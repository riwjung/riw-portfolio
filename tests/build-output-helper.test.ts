import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { listOutFiles, OUT_DIR, readOutBytes, readOutText } from "./helpers/build-output";

const tempRoot = realpathSync(tmpdir());
let sandbox: string | undefined;
beforeEach(() => {
  sandbox = mkdtempSync(join(tempRoot, "riw-output-"));
  vi.spyOn(process, "cwd").mockReturnValue(sandbox);
});
afterEach(() => {
  vi.restoreAllMocks();
  if (!sandbox) return;
  const target = realpathSync(sandbox);
  if (
    target !== sandbox ||
    dirname(target) !== tempRoot ||
    !basename(target).startsWith("riw-output-")
  ) {
    throw new Error("Unexpected build-output test temporary directory");
  }
  rmSync(target, { recursive: true, force: true });
  sandbox = undefined;
});
it("names the build prerequisite for every reader", () => {
  expect(OUT_DIR).toBe("out");
  for (const read of [listOutFiles, () => readOutBytes("missing"), () => readOutText("missing")]) {
    expect(read).toThrow("run npm run build first");
  }
});
it("lists relative POSIX paths and preserves bytes and UTF-8", () => {
  if (!sandbox) throw new Error("Build-output test temporary directory is missing");
  const root = join(sandbox, OUT_DIR);
  mkdirSync(join(root, "th"), { recursive: true });
  writeFileSync(join(root, "th", "index.html"), "ไทย");
  writeFileSync(join(root, "asset.bin"), Buffer.from([0, 255]));
  expect(listOutFiles()).toEqual(["asset.bin", "th/index.html"]);
  expect(readOutText("th/index.html")).toBe("ไทย");
  expect([...readOutBytes("asset.bin")]).toEqual([0, 255]);
});
