---
model: sonnet
effort: medium
reason: Exact parser, file traversal and fixture tests for the page policy.
---

# Task 01. Add the per-page CSP transformation

Read [the overview](00_OVERVIEW.md) first. This task implements the HTML part of R1 and all of R5 and R5a, with fixture coverage for AC4 and AC5. Task 02 wires the CLI into `npm run build`.

## Harness

Use Vitest's existing unit configuration. The tests create a temporary export per case. Before deleting it in `afterEach`, they verify that its resolved path is a direct child of the system temporary directory.

## Tests

Create `tests/add-csp-hashes.test.ts`.

```typescript
// @vitest-environment node
import { webcrypto } from "node:crypto";
import {
  mkdirSync,
  mkdtempDisposableSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addCspHashes } from "../scripts/add-csp-hashes.ts";

const metaStart = `<meta http-equiv="Content-Security-Policy" content="script-src 'self'`;
const tempRoot = realpathSync(tmpdir());
let fixtureDir: ReturnType<typeof mkdtempDisposableSync>;

beforeEach(() => {
  fixtureDir = mkdtempDisposableSync(join(tempRoot, "csp-export-"));
});

afterEach(() => {
  if (dirname(realpathSync(fixtureDir.path)) !== tempRoot) {
    throw new Error(`Unexpected fixture directory: ${fixtureDir.path}`);
  }
  fixtureDir.remove();
});

function fixture(path: string, source: string): string {
  const destination = join(fixtureDir.path, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, source);
  return destination;
}

async function hash(text: string): Promise<string> {
  const digest = await webcrypto.subtle.digest("SHA-256", Buffer.from(text, "utf8"));
  return `'sha256-${Buffer.from(digest).toString("base64")}'`;
}

describe("addCspHashes", () => {
  it("uses parsed script text and inserts at the source head without changing other bytes", async () => {
    const first = `\r\nvoid "<script data-x='string'> &amp; ไทย";\rvoid 0;\r\n`;
    const second = " void 1; ";
    const beforeHead = `\uFEFF<!doctype html><!-- 🐇 <head><script data-x="comment">void 2;</script> -->\r\n<html>`;
    const head = `<HEAD data-note="greater > than">`;
    const rest = [
      "\r\n<!-- Keep this first source comment and the original line endings. -->",
      `<script ID="bootstrap">${first}</script>`,
      `<script SRC="/app.js" async>void 3;</script>`,
      `</HEAD><body>`,
      `<textarea><script data-x="text">void 4;</script></textarea>`,
      `<svg><script href="/external.svg.js" type="application/ecmascript"></script></svg>`,
      `<template><meta http-equiv="Content-Security-Policy"><script data-x="template">void 5;</script></template>`,
      `<noscript><meta http-equiv="Content-Security-Policy"><script data-x="noscript">void 6;</script></noscript>`,
      `<script>${first}</script><script>${second}</script></body></html>`,
    ].join("");
    const path = fixture("en/about/index.html", `${beforeHead}${head}${rest}`);

    expect(addCspHashes(fixtureDir.path)).toBe(1);
    const firstHash = await hash(`\nvoid "<script data-x='string'> &amp; ไทย";\nvoid 0;\n`);
    const secondHash = await hash(second);
    expect(readFileSync(path, "utf8")).toBe(
      `${beforeHead}${head}${metaStart} ${firstHash} ${secondHash}">${rest}`,
    );
  });

  it("processes root and nested HTML and keeps a hash-free page at self only", () => {
    const source = `<!doctype html><html><head></head><body>Nothing to hash</body></html>`;
    const root = fixture("index.html", source);
    const external = source.replace("Nothing to hash", `<script src="/only.js" defer></script>`);
    const notFound = fixture("404/index.html", external);
    const unchanged = fixture("404/payload.txt", source);

    expect(addCspHashes(fixtureDir.path)).toBe(2);
    expect(readFileSync(root, "utf8")).toBe(source.replace("<head>", `<head>${metaStart}">`));
    expect(readFileSync(notFound, "utf8")).toBe(external.replace("<head>", `<head>${metaStart}">`));
    expect(readFileSync(unchanged, "utf8")).toBe(source);
  });

  it.each([
    ["<script data-x='1'>void 0;</script>", "Unexpected inline script attribute: data-x"],
    [
      `<meta content="script-src 'self'" HTTP-EQUIV="Content-Security-Policy">`,
      "Existing meta CSP",
    ],
  ])("rejects invalid markup %s with the file path before writing any page", (markup, reason) => {
    const valid = `<!doctype html><html><head></head><body></body></html>`;
    const invalid = valid.replace("</head>", `${markup}</head>`);
    const root = fixture("a.html", valid);
    const bad = fixture("th/about/index.html", invalid);

    expect(() => addCspHashes(fixtureDir.path)).toThrow(`${bad}: ${reason}`);
    expect(readFileSync(root, "utf8")).toBe(valid);
    expect(readFileSync(bad, "utf8")).toBe(invalid);
  });

  it("requires an explicit head opening tag", () => {
    const path = fixture("index.html", `<!doctype html><title>Implicit head</title>`);
    expect(() => addCspHashes(fixtureDir.path)).toThrow(
      `${path}: Missing explicit head opening tag`,
    );
  });
});
```

## Red

Run `npm test -- tests/add-csp-hashes.test.ts`. Vitest fails to resolve `../scripts/add-csp-hashes.ts`.

## Implementation

In `package.json` and the root `packages[""]` `dependencies` object in `package-lock.json`, insert `"parse5": "8.1.1",` immediately after the `next` entry. In `package-lock.json` remove `"dev": true,` from `packages["node_modules/parse5"]` and `packages["node_modules/entities"]`. Keep the versions, URLs, hashes and remaining lock entries. These edits promote the already locked parser and its transitive dependency to install with the build's direct dependencies.

Create `scripts/add-csp-hashes.ts`.

```typescript
import { isUtf8 } from "node:buffer";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type DefaultTreeAdapterTypes, defaultTreeAdapter, html, parse } from "parse5";

const { isElementNode, isTextNode } = defaultTreeAdapter;
type ChildNode = DefaultTreeAdapterTypes.ChildNode;
type Element = DefaultTreeAdapterTypes.Element;

function* elements(children: ChildNode[]): Generator<Element> {
  for (const child of children) {
    if (!isElementNode(child)) continue;
    yield child;
    // The default adapter stores template contents separately from childNodes.
    yield* elements(child.childNodes);
  }
}

function scriptText(children: ChildNode[]): string {
  let text = "";
  for (const child of children) {
    if (isTextNode(child)) text += child.value;
    if (isElementNode(child)) text += scriptText(child.childNodes);
  }
  return text;
}

function insertPolicy(source: string, path: string): string {
  const bomLength = source.startsWith("\uFEFF") ? 1 : 0;
  const document = parse(source.slice(bomLength), {
    scriptingEnabled: true,
    sourceCodeLocationInfo: true,
  });
  const hashes = new Set<string>();
  let headEnd: number | undefined;

  for (const { tagName, namespaceURI, attrs, childNodes, sourceCodeLocation } of elements(
    document.childNodes,
  )) {
    if (namespaceURI === html.NS.HTML) {
      if (tagName === "head") headEnd = sourceCodeLocation?.startTag?.endOffset;
      if (
        tagName === "meta" &&
        attrs.some(
          ({ name, value }) =>
            name === "http-equiv" && value.trim().toLowerCase() === "content-security-policy",
        )
      ) {
        throw new Error(`${path}: Existing meta CSP`);
      }
    }
    if (tagName !== "script" || (namespaceURI !== html.NS.HTML && namespaceURI !== html.NS.SVG)) {
      continue;
    }
    const external = attrs.some(({ name, namespace }) =>
      namespaceURI === html.NS.HTML
        ? name === "src"
        : name === "href" && (namespace === undefined || namespace === html.NS.XLINK),
    );
    if (external) continue;
    const unexpected = attrs.find(({ name, namespace }) => name !== "id" || namespace);
    if (unexpected) {
      throw new Error(`${path}: Unexpected inline script attribute: ${unexpected.name}`);
    }
    const hash = createHash("sha256").update(scriptText(childNodes), "utf8").digest("base64");
    hashes.add(`'sha256-${hash}'`);
  }

  if (headEnd === undefined) throw new Error(`${path}: Missing explicit head opening tag`);
  const offset = headEnd + bomLength;
  const policy = ["script-src 'self'", ...hashes].join(" ");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  return `${source.slice(0, offset)}${meta}${source.slice(offset)}`;
}

export function addCspHashes(outDir: string): number {
  const paths = readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.html$/i.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  if (paths.length === 0) throw new Error(`${outDir}: No exported HTML files`);

  const pages = paths.map((path) => {
    const bytes = readFileSync(path);
    if (!isUtf8(bytes)) throw new Error(`${path}: Exported HTML is not UTF-8`);
    return { path, source: insertPolicy(bytes.toString("utf8"), path) };
  });
  for (const { path, source } of pages) writeFileSync(path, source);
  return pages.length;
}

if (import.meta.main) {
  const pageCount = addCspHashes("out");
  console.log(`Added script CSP to ${pageCount} exported HTML files`);
}
```

The parser provides the script text after HTML newline normalization. Script data keeps literal character-reference text such as `&amp;`. The parsed HTML head supplies a source offset, and insertion splices the original source at that offset. The file walk computes every page's replacement before writing any file. The parser excludes external HTML scripts by `src` and external SVG scripts by `href` or `xlink:href`.

## Green

Run `npm ci`, `npm test -- tests/add-csp-hashes.test.ts` and `npm test`. The locked install succeeds, all five fixture cases pass and the unit suite passes. Run `npm run check` and `git diff --check`. Both exit zero.
