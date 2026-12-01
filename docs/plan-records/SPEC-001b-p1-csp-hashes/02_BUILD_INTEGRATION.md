---
model: sonnet
effort: medium
reason: Exact npm wiring, narrowly scoped segment export correction and independent output checks.
---

# Task 02. Wire the build and verify the exported files

Read [the overview](00_OVERVIEW.md) and finish Task 01 first. This task covers the build path in R1 and R6, guards R2 and R7, and supplies AC1, AC6 and AC7. It restores the segment payload URLs Next.js uses for AC2 on Windows.

## Harness

Use the existing Vitest unit and build configurations. The segment test creates temporary generated files and verifies their resolved directory before cleanup. The export test reads the existing build through `tests/helpers/build-output.ts`.

Run `npm run build` now, before adding the tests below. This produces the baseline export while `build` still runs only Next.js. Next.js type-checks test imports, so this baseline must exist before the new unit test references the segment module.

## Tests

Create `tests/next-export-segments.test.ts`.

```typescript
// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempDisposableSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { publishDottedSegmentFiles } from "../scripts/next-export-segments.ts";

const nested = "en/about/__next.$d$lang/about/__PAGE__.txt";
const dotted = "en/about/__next.$d$lang.about.__PAGE__.txt";
const payload = Buffer.from([0x30, 0x3a, 0x00, 0xe0, 0xff]);
const tempRoot = realpathSync(tmpdir());
let sandbox: ReturnType<typeof mkdtempDisposableSync>;
let out: string;
let next: string;

function fixture(root: string, path: string, contents: string | Uint8Array): string {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
  return file;
}

beforeEach(() => {
  sandbox = mkdtempDisposableSync(join(tempRoot, "next-export-segments-"));
  out = join(sandbox.path, "out");
  next = join(sandbox.path, ".next");
  fixture(
    next,
    "prerender-manifest.json",
    JSON.stringify({
      routes: {
        "/en/about": { dataRoute: "/en/about.rsc" },
        "/robots.txt": { dataRoute: null },
        "/_global-error": { dataRoute: "/_global-error.rsc" },
      },
    }),
  );
  fixture(next, "server/app/en/about.segments/$d$lang/about/__PAGE__.segment.rsc", payload);
  fixture(out, "en/about/index.html", "<!doctype html><html><head></head></html>");
  fixture(out, "en/about/__next._tree.txt", "tree");
  fixture(out, "en/about/__next._full.txt", "full");
});

afterEach(() => {
  if (dirname(realpathSync(sandbox.path)) !== tempRoot) {
    throw new Error(`Unexpected fixture directory: ${sandbox.path}`);
  }
  sandbox.remove();
});

describe("publishDottedSegmentFiles", () => {
  it("copies the exact Windows payload bytes and leaves unrelated files alone", () => {
    const source = fixture(out, nested, payload);
    const unrelated = fixture(out, "en/about/__next.$d$lang/manual/__PAGE__.txt", "public asset");
    fixture(out, "manual/index.html", "public page");
    fixture(out, "manual/__next.$d$lang/about/__PAGE__.txt", "public asset");

    expect(publishDottedSegmentFiles(out, next)).toBe(1);
    expect(readFileSync(join(out, dotted))).toEqual(payload);
    expect(readFileSync(source)).toEqual(payload);
    expect(readFileSync(unrelated, "utf8")).toBe("public asset");
    expect(existsSync(join(out, "en/about/__next.$d$lang.manual.__PAGE__.txt"))).toBe(false);
    expect(existsSync(join(out, "manual/__next.$d$lang.about.__PAGE__.txt"))).toBe(false);
    expect(publishDottedSegmentFiles(out, next)).toBe(0);
  });

  it("accepts the Linux flat export without writing another copy", () => {
    const path = fixture(out, dotted, payload);
    expect(publishDottedSegmentFiles(out, next)).toBe(0);
    expect(readFileSync(path)).toEqual(payload);
    expect(existsSync(join(out, nested))).toBe(false);
  });

  it("accepts a flat export for a static route containing Unicode and a dot", () => {
    const route = "en/café.notes";
    fixture(
      next,
      "prerender-manifest.json",
      JSON.stringify({ routes: { [`/${route}`]: { dataRoute: `/${route}.rsc` } } }),
    );
    fixture(next, `server/app/${route}.segments/$d$lang/notes/__PAGE__.segment.rsc`, payload);
    const path = fixture(out, `${route}/__next.$d$lang.notes.__PAGE__.txt`, payload);

    expect(publishDottedSegmentFiles(out, next)).toBe(0);
    expect(readFileSync(path)).toEqual(payload);
  });

  it("leaves an unrelated nested file alone when the canonical flat output exists", () => {
    const source = fixture(out, nested, "public asset at nested path");
    const destination = fixture(out, dotted, payload);

    expect(publishDottedSegmentFiles(out, next)).toBe(0);
    expect(readFileSync(source, "utf8")).toBe("public asset at nested path");
    expect(readFileSync(destination)).toEqual(payload);
  });

  it("fails on a different destination without overwriting either file", () => {
    const source = fixture(out, nested, payload);
    const destination = fixture(out, dotted, "public asset at destination");

    expect(() => publishDottedSegmentFiles(out, next)).toThrow(`Segment collision: ${destination}`);
    expect(readFileSync(source)).toEqual(payload);
    expect(readFileSync(destination, "utf8")).toBe("public asset at destination");
  });

  it("reports a missing segment if neither layout supplied it", () => {
    const destination = join(out, dotted);
    expect(() => publishDottedSegmentFiles(out, next)).toThrow(
      `Missing exported segment: ${destination}`,
    );
  });
});
```

Create `tests/csp-build-config.test.ts`.

```typescript
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("runs the CSP step after a successful Next build and uses that build for local E2E", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8")) as {
    scripts: Record<string, string>;
  };
  expect(scripts.build).toBe("next build && node scripts/add-csp-hashes.ts");
  expect(scripts["e2e:local"]).toBe("npm run build && playwright test");
});
```

In `tests/vercel-config.test.ts`, replace the final `it("does not allow eval in scripts", ...)` block with the following block. Keep the other tests.

```typescript
  it("keeps the exact response CSP on every path", () => {
    const expected = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "object-src 'none'",
    ].join("; ");
    expect(headersForAllPaths().get("content-security-policy")).toBe(expected);
  });
```

Replace the final test in `tests/serve-config.test.ts` with the following block, which verifies the actual header value reaches the local server configuration.

```typescript
  it("carries the real vercel.json CSP into the local server config", () => {
    const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as Parameters<
      typeof toServeConfig
    >[0];
    const responsePolicy = vercel.headers
      ?.find(({ source }) => source === "/(.*)")
      ?.headers.find(({ key }) => key === "Content-Security-Policy");
    expect(responsePolicy).toBeDefined();
    const localPolicy = toServeConfig(vercel)
      .headers.find(({ source }) => source === "**")
      ?.headers.find(({ key }) => key === "Content-Security-Policy");
    expect(localPolicy).toEqual(responsePolicy);
  });
```

Create `tests/build/csp-hashes.test.ts`.

```typescript
// @vitest-environment jsdom
import { webcrypto } from "node:crypto";
import { expect, it } from "vitest";
import { listOutFiles, readOutText } from "../helpers/build-output";

async function scriptHash(script: Element): Promise<string> {
  const text = Buffer.from(script.textContent ?? "", "utf8");
  const digest = await webcrypto.subtle.digest("SHA-256", text);
  return `'sha256-${Buffer.from(digest).toString("base64")}'`;
}

function isInlineScript(script: Element): boolean {
  if (script.closest("noscript")) return false;
  if (script.namespaceURI === "http://www.w3.org/1999/xhtml") return !script.hasAttribute("src");
  return (
    script.namespaceURI === "http://www.w3.org/2000/svg" &&
    !script.hasAttribute("href") &&
    !script.hasAttributeNS("http://www.w3.org/1999/xlink", "href")
  );
}

it("inserts exactly the scripts of every exported page in its first head node", async () => {
  const files = listOutFiles().filter((path) => /\.html$/i.test(path));
  expect(files).toEqual(
    expect.arrayContaining(["index.html", "404.html", "404/index.html", "_not-found/index.html"]),
  );

  for (const file of files) {
    const document = new DOMParser().parseFromString(readOutText(file), "text/html");
    const policies = Array.from(document.querySelectorAll("meta[http-equiv]")).filter(
      (meta) =>
        !meta.closest("noscript") &&
        meta.getAttribute("http-equiv")?.toLowerCase() === "content-security-policy",
    );
    expect(policies, file).toHaveLength(1);
    expect(policies[0], file).toBe(document.head.firstChild);

    const scripts = Array.from(document.querySelectorAll("script")).filter(isInlineScript);
    const hashes = new Set(await Promise.all(scripts.map(scriptHash)));
    const sources = policies[0]?.getAttribute("content")?.split(" ") ?? [];
    expect(sources.slice(0, 2), file).toEqual(["script-src", "'self'"]);
    expect(sources.slice(2).sort(), file).toEqual([...hashes].sort());
  }
});

it("exports the dotted page payload requested by Next client navigation", () => {
  const files = listOutFiles();
  expect(files).toContain("en/about/__next.$d$lang.about.__PAGE__.txt");
  expect(readOutText("en/about/__next.$d$lang.about.__PAGE__.txt")).not.toBe("");
});
```

## Red

Run `npm test -- tests/next-export-segments.test.ts tests/csp-build-config.test.ts tests/vercel-config.test.ts tests/serve-config.test.ts`. Vitest fails to resolve the segment module, and the npm script assertion receives `next build`. The response policy tests pass against the baseline.

Run `npm run test:build -- tests/build/csp-hashes.test.ts` against the baseline in the Harness section. The unprocessed export has zero meta CSPs. The dotted payload assertion also fails on Windows, where the export wrote a nested path.

## Implementation

Create `scripts/next-export-segments.ts`.

```typescript
import { constants, copyFileSync, existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

type PrerenderManifest = { routes: Record<string, { dataRoute: string | null }> };
const producerSuffix = ".segment.rsc";

function relativeRoute(path: string): string {
  if (path === "/") return "";
  const route = path.slice(1);
  const invalidPart = route
    .split("/")
    .some((part) => !part || /^\.\.? *$/.test(part) || part.includes("\\") || part.includes(":"));
  if (!path.startsWith("/") || invalidPart) {
    throw new Error(`Unexpected Next.js route path: ${path}`);
  }
  return route;
}

export function publishDottedSegmentFiles(outDir: string, nextDir: string): number {
  const manifest = JSON.parse(
    readFileSync(join(nextDir, "prerender-manifest.json"), "utf8"),
  ) as PrerenderManifest;
  let copied = 0;

  for (const [route, { dataRoute }] of Object.entries(manifest.routes)) {
    if (route === "/_global-error" || !dataRoute?.endsWith(".rsc")) continue;
    const routeOutput = join(outDir, relativeRoute(route));
    const stem = relativeRoute(dataRoute.slice(0, -4));
    const producers = join(nextDir, "server", "app", `${stem}.segments`);
    if (!existsSync(producers)) continue;

    // Windows exports the path separators as directories. The router requests dots.
    for (const entry of readdirSync(producers, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(producerSuffix)) continue;
      const producer = join(entry.parentPath, entry.name);
      const segment = relative(producers, producer).slice(0, -producerSuffix.length);
      const parts = segment.split(sep);
      if (parts.length === 1) continue;
      const source = join(routeOutput, `__next.${segment}.txt`);
      const destination = join(routeOutput, `__next.${parts.join(".")}.txt`);
      const expected = readFileSync(producer);
      const existing = lstatSync(destination, { throwIfNoEntry: false });

      if (existing) {
        if (!existing.isFile() || !expected.equals(readFileSync(destination))) {
          throw new Error(`Segment collision: ${destination}`);
        }
        continue;
      }
      if (!lstatSync(source, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`Missing exported segment: ${destination}`);
      }
      if (!expected.equals(readFileSync(source))) {
        throw new Error(`Unexpected exported segment contents: ${source}`);
      }
      copyFileSync(source, destination, constants.COPYFILE_EXCL);
      copied += 1;
    }
  }

  return copied;
}
```

In `scripts/add-csp-hashes.ts`, insert this import after the parse5 import.

```typescript
import { publishDottedSegmentFiles } from "./next-export-segments.ts";
```

Replace its final `if (import.meta.main)` block.

```typescript
if (import.meta.main) {
  const segmentCount = publishDottedSegmentFiles("out", ".next");
  const pageCount = addCspHashes("out");
  console.log(`Added script CSP to ${pageCount} exported HTML files`);
  if (segmentCount > 0) console.log(`Copied ${segmentCount} dotted Next.js segment files`);
}
```

In `package.json`, replace these two script values. `package-lock.json` does not record scripts.

```json
    "build": "next build && node scripts/add-csp-hashes.ts",
    "e2e:local": "npm run build && playwright test"
```

Keep `vercel.json`, `scripts/write-serve-config.ts`, `playwright.config.ts` and `.github/workflows/ci.yml` as they are. The CI jobs already call the npm entry points.

## Green

Run the four focused unit files again, then `npm run build` and `npm run test:build`. All focused unit and build tests pass. For the current site, a successful build reports 12 hashed HTML files. A Windows-shaped export reports additional dotted files and a Linux-shaped export already supplies them. Run `npm run check` and `git diff --check`. Both exit zero.
