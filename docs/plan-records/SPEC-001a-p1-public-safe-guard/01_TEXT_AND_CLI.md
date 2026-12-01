---
model: sonnet
effort: medium
reason: Apply and verify the complete failure-handling paths.
---

# Text rules and CLI

Read `00_OVERVIEW.md` first. Run commands from the repository root.

## Harness

Use the existing Vitest setup. Runtime-assembled samples keep test values out of documentation scans.

## Tests

Replace `tests/public-safe.test.ts`.

```ts
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";
import { findViolations } from "../scripts/check-public-safe";

const path = "content/a.json";
const url = (host: string, scheme = "https:") => scheme + "/".repeat(2) + host;
const addr = (host: string) => ["tester", host].join("@");
const legacy = ["default", "aspx"].join(".");
const ip = [10, 1, 2, 3].join(".");
const scan = (text: string, file = path) => findViolations([{ path: file, text }]);

it.each(["csv", "TSV", "xls", "xlsx", "xlsm", "xlsb", "ods"])("blocks raw %s", (ext) => {
  const file = "other/sample." + ext;
  expect(scan("", file)).toEqual([{ path: file, line: 1, rule: "raw-data-file" }]);
});
it("reports rule and position for every affected line", () => {
  expect(scan(["ok", url("sample.lan"), addr("example.org")].join("\r\n"))).toEqual([
    { path, line: 2, rule: "internal-host" }, { path, line: 3, rule: "email-not-allowed" },
  ]);
});
it.each(["local", "lan", "corp", "internal", "intranet", "home"])("blocks %s hosts", (s) => {
  expect(scan(url("sample." + s), "docs/n.md")[0]?.rule).toBe("internal-host");
  expect(scan(addr("sample." + s), "NOTES.md")[0]?.rule).toBe("internal-host");
});
it("checks single labels, protocol-relative URLs, schemes and exact hosts", () => {
  expect(scan(addr("single"))[0]?.rule).toBe("internal-host");
  expect(scan(url("single", ""))[0]?.rule).toBe("internal-host");
  expect(scan(url("github.com.example.org"))[0]?.rule).toBe("host-not-allowed");
  expect(scan(url("github.com", "http:"))[0]?.rule).toBe("insecure-url");
  expect(scan(url("github.com@unlisted.example"))[0]?.rule).toBe("host-not-allowed");
  expect(scan(url("example.org", "ftp:"))[0]?.rule).toBe("host-not-allowed");
});
it("keeps raw IPv4 and legacy link rules and skips binary text", () => {
  expect(scan(ip, "src/a.yaml")[0]?.rule).toBe("ipv4-address");
  expect(scan(legacy, "public/a.txt")[0]?.rule).toBe("aspx-url");
  expect(scan(ip, "public/a.JPG")).toEqual([]);
});
it("accepts approved hosts, email, namespace and dictionary keys", () => {
  for (const host of ["github.com", "www.linkedin.com", "mmk-frontend-client.maemorkratai.workers.dev"]) {
    expect(scan(url(host))).toEqual([]);
  }
  expect(scan("sawettachatsuthum@gmail.com")).toEqual([]);
  expect(scan(url("www.w3.org/2000/svg", "http:"))).toEqual([]);
  expect(scan(url("www.w3.org/news", "http:"))[0]?.rule).toBe("insecure-url");
  expect(scan(url("www.w3.org/news"))[0]?.rule).toBe("host-not-allowed");
  expect(scan("nav.home and server.lan")).toEqual([]);
  const escapedCommentEnd = String.fromCharCode(92, 42, 92, 47, 47, 103);
  expect(scan(escapedCommentEnd, "docs/tests.md")).toEqual([]);
});
it("limits documentation exceptions to their scope", () => {
  for (const host of ["localhost", "127.0.0.1", "192.0.2.1", "198.51.100.1", "203.0.113.1"]) {
    expect(scan(url(host, "http:"), "README.md")).toEqual([]);
    expect(scan(url(host, "http:"))).not.toEqual([]);
  }
  expect(scan(url("unlisted.example"), "docs/design.md")).toEqual([]);
  expect(scan(ip, "docs/design.md")[0]?.rule).toBe("ipv4-address");
  expect(scan(legacy, "docs/design.md")[0]?.rule).toBe("aspx-url");
  expect(scan(ip, "docs/reference/old.md")).toEqual([]);
  expect(scan(ip, "tests/fake.ts")).toEqual([]);
});

function removePublicSafeFixture(cwd: string, tempRoot: string): void {
  const target = realpathSync(cwd);
  if (
    target !== cwd ||
    dirname(target) !== tempRoot ||
    !basename(target).startsWith("public-safe-")
  ) {
    throw new Error("Unexpected public-safe test temporary directory");
  }
  rmSync(target, { recursive: true, force: true });
}

it("prints only the location and rule on stderr", () => {
  const tempRoot = realpathSync(tmpdir());
  const cwd = mkdtempSync(join(tempRoot, "public-safe-"));
  try {
    expect(spawnSync("git", ["init", "-q"], { cwd }).status).toBe(0);
    mkdirSync(join(cwd, "content"));
    writeFileSync(join(cwd, "content", "fixture.txt"), "\n" + addr("example.org"));
    const result = spawnSync(process.execPath, [resolve("scripts/check-public-safe.ts")], {
      cwd, encoding: "utf8", env: { ...process.env, NODE_NO_WARNINGS: "1" },
    });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr.trim()).toBe("content/fixture.txt:2: email-not-allowed");
  } finally {
    removePublicSafeFixture(cwd, tempRoot);
  }
});
```

## Red

`npm test -- tests/public-safe.test.ts` fails on missing line numbers and host/email rules.

## Implementation

Create `scripts/public-safe-allowlist.json`.

```json
{
  "hosts": ["www.linkedin.com", "github.com", "mmk-frontend-client.maemorkratai.workers.dev"],
  "emails": ["sawettachatsuthum@gmail.com"],
  "xmlNamespaceHosts": ["www.w3.org"]
}
```

Replace `scripts/check-public-safe.ts`.

```ts
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import allowlist from "./public-safe-allowlist.json" with { type: "json" };

export type SourceFile = { path: string; text: string };
export type Violation = { path: string; line: number; rule: string };

const rawData = /\.(?:csv|tsv|xlsx?|xlsm|xlsb|ods)$/i;
const binary = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf|mp4|webm)$/i;
const source = /^(?:content|src|public)\//;
const docs = /^(?:docs\/(?!reference\/)|[^/]+\.md$)/i;
const urls = /(?<![\w/:\\])(?:[a-z][a-z\d+.-]*:)?\/\/(?=[\w%\[])[^\s"'\x60<>{}\\()*]+/gi;
const emails = /[\w.%+-]+@(?:[\w-]+\.)*[\w-]+/g;
const ipv4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

export function needsTextScan(path: string): boolean {
  return (source.test(path) || docs.test(path)) && !binary.test(path) && !rawData.test(path);
}

function docHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" ||
    /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)$/.test(host);
}

function internal(host: string): boolean {
  return !host.includes(".") || /\.(?:local|lan|corp|internal|intranet|home)$/i.test(host);
}

function urlRule(token: string, document: boolean): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(token.replace(/[.,;:!?]+$/, ""), "https:" + "/".repeat(2) + "example.org");
  } catch {
    return "invalid-url";
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (document && docHost(host)) return;
  const namespace = allowlist.xmlNamespaceHosts.includes(host) &&
    ["/2000/svg", "/1999/xlink", "/1999/xhtml", "/2001/XMLSchema", "/2001/XMLSchema-instance", "/XML/1998/namespace"].includes(parsed.pathname) &&
    !parsed.username && !parsed.password && !parsed.port && !parsed.search && !parsed.hash;
  if (namespace) return;
  if (parsed.protocol === "http:") return "insecure-url";
  if (internal(host)) return "internal-host";
  if (!document && !allowlist.hosts.includes(host)) return "host-not-allowed";
}

function lineRules(text: string, document: boolean): Set<string> {
  const rules = new Set<string>();
  if (/[.]aspx\b/i.test(text)) rules.add("aspx-url");
  for (const [value] of text.matchAll(ipv4)) {
    if (!document || !docHost(value)) rules.add("ipv4-address");
  }
  for (const [value] of text.matchAll(urls)) {
    const rule = urlRule(value, document);
    if (rule) rules.add(rule);
  }
  for (const [value] of text.matchAll(emails)) {
    const host = value.slice(value.lastIndexOf("@") + 1).toLowerCase();
    if (document && docHost(host)) continue;
    if (internal(host)) rules.add("internal-host");
    else if (!document && !allowlist.emails.includes(value)) rules.add("email-not-allowed");
  }
  return rules;
}

export function findViolations(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  for (const { path, text } of files) {
    if (rawData.test(path)) {
      violations.push({ path, line: 1, rule: "raw-data-file" });
    } else if (needsTextScan(path)) {
      for (const [index, line] of text.split(/\r\n?|\n/).entries()) {
        for (const rule of lineRules(line, docs.test(path))) {
          violations.push({ path, line: index + 1, rule });
        }
      }
    }
  }
  return violations;
}

function report({ path, line, rule }: Violation): void {
  const safePath = path.replace(/[\p{Cc}\p{Cf}]/gu, (char) => encodeURIComponent(char));
  console.error(safePath + ":" + line + ": " + rule);
  process.exitCode = 1;
}

function main(): void {
  const output = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  });
  for (const path of new Set(output.split("\0").filter(Boolean))) {
    try {
      const stat = lstatSync(path, { throwIfNoEntry: false });
      if (!stat) continue;
      if (stat.isSymbolicLink()) {
        report({ path, line: 1, rule: "uninspected-link" });
        continue;
      }
      if (!stat.isFile()) continue;
      const text = needsTextScan(path) ? readFileSync(path, "utf8") : "";
      for (const hit of findViolations([{ path, text }])) report(hit);
    } catch {
      report({ path, line: 1, rule: "unreadable-file" });
    }
  }
  if (!process.exitCode) console.log("public-safe check: no violations");
}

if (import.meta.main) {
  try {
    main();
  } catch {
    report({ path: ".", line: 1, rule: "file-list-error" });
  }
}
```

## Green

Run `npx --no-install biome check --write scripts/check-public-safe.ts tests/public-safe.test.ts scripts/public-safe-allowlist.json`, `npm test -- tests/public-safe.test.ts`, `npm run lint` and `npm run typecheck`. Each exits zero. The full text scan becomes green in task 03.
