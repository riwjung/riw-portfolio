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
