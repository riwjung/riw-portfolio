---
model: sonnet
effort: medium
reason: Separate export checks from build-independent tests and cover file traversal with fixtures.
---

# Build-output test harness

Read `00_OVERVIEW.md` first.

## Harness

Add `"test:build": "vitest run --config vitest.build.config.mts",` immediately below `"test": "vitest run",` in package.json. In `vitest.config.mts`, add `configDefaults` to the existing `{ defineConfig }` import from `vitest/config`. Add `exclude: [...configDefaults.exclude, "tests/build/**"],` below the existing `test.include`. Keep p2's dependencies and tests. Add the separate configuration below. It supports DOMParser in p4 and p5 without another package.


`vitest.build.config.mts`

```ts
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/build/**/*.test.ts"],
  },
});
```

## Tests


`tests/build-output-helper.test.ts`

```ts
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
  if (target !== sandbox || dirname(target) !== tempRoot || !basename(target).startsWith("riw-output-")) {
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
```

## Red

Run `npm test -- tests/build-output-helper.test.ts`. Expect an unresolved helper import.

## Implementation


`tests/helpers/build-output.ts`

```ts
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
```

## Green

Repeat the red command. Both fixture tests pass even with no production export. Run `npm test` and expect exit 0. Only trusted test code calls the helper with repository-relative artifact names.


Run `npx biome check --write` with the paths of this task's new and modified TypeScript files, then `npm run check`. Expect both to exit 0. Keep formatting and import ordering from the installed Biome version.
