import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const OUT_DIR = "out";

function outputRoot(): string {
  const root = join(process.cwd(), OUT_DIR);
  if (!existsSync(root)) throw new Error("run npm run build first");
  return root;
}

export function listOutFiles(): string[] {
  const root = outputRoot();
  function walk(prefix: string): string[] {
    return readdirSync(join(root, prefix), { withFileTypes: true }).flatMap((entry) => {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return walk(path);
      return entry.isFile() ? [path] : [];
    });
  }
  return walk("").sort();
}

export function readOutText(relPath: string): string {
  return readFileSync(join(outputRoot(), relPath), "utf8");
}

export function readOutBytes(relPath: string): Uint8Array {
  return readFileSync(join(outputRoot(), relPath));
}
