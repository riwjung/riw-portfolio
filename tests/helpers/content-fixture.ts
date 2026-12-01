import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import profile from "../../content/profile.json";

export function createContentFixture() {
  const tempRoot = realpathSync(tmpdir());
  const root = mkdtempSync(join(tempRoot, "portfolio-content-"));
  const contentDir = join(root, "content");
  const publicDir = join(root, "public");
  function cleanup() {
    const target = realpathSync(root);
    if (
      target !== root ||
      dirname(target) !== tempRoot ||
      !basename(target).startsWith("portfolio-content-")
    ) {
      throw new Error("Unexpected content fixture temporary directory");
    }
    rmSync(target, { recursive: true, force: true });
  }
  try {
    cpSync("content", contentDir, { recursive: true });
    mkdirSync(join(publicDir, "cv"), { recursive: true });
    writeFileSync(join(publicDir, profile.cv.slice(1)), "fixture");
  } catch (error) {
    cleanup();
    throw error;
  }
  return {
    opts: { contentDir, publicDir },
    write(path: string, value: unknown) {
      writeFileSync(join(contentDir, path), JSON.stringify(value));
    },
    cleanup,
  };
}
