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
    { path, line: 2, rule: "internal-host" },
    { path, line: 3, rule: "email-not-allowed" },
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
  for (const host of [
    "github.com",
    "www.linkedin.com",
    "mmk-frontend-client.maemorkratai.workers.dev",
  ]) {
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
      cwd,
      encoding: "utf8",
      env: { ...process.env, NODE_NO_WARNINGS: "1" },
    });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr.trim()).toBe("content/fixture.txt:2: email-not-allowed");
  } finally {
    removePublicSafeFixture(cwd, tempRoot);
  }
});
