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
