---
model: sonnet
effort: medium
reason: One module and one test file, both given in full. The test mocks next/font/local, so a small amount of care is needed if the mock fails.
---

# Task 02: The font module

Read `00_OVERVIEW.md` first. Task 01 must be done (`fonts/` exists and `tests/fonts-files.test.ts` passes).

## Goal

Create `src/lib/fonts.ts`, which loads the committed woff2 files through `next/font/local` and exports `fontVariableClassNames`, the string of CSS variable class names that p4 and p5 put on `<html>` (R21, Shared Contract "Font module"). The debate that led to five calls instead of three is in `docs/battlegrounds/SPEC-001a-p3-look/02_FONT_MODULE/debate.md`.

## Files

| Action | Path |
| :--- | :--- |
| Create | `src/lib/fonts.ts` |
| Create | `tests/fonts-module.test.ts` |

`src/lib/` does not exist yet. Create it. If p2 already created it, add the file beside p2's files and do not touch them.

## Variable names (law for tasks 03 and 05)

| Call | CSS variable | Files |
| :--- | :--- | :--- |
| Bai Jamjuree Latin | `--font-bai-jamjuree` | `fonts/bai-jamjuree/bai-jamjuree-latin-{500,600,700}-normal.woff2` |
| Bai Jamjuree Thai | `--font-bai-jamjuree-th` | `fonts/bai-jamjuree/bai-jamjuree-thai-{500,600,700}-normal.woff2` |
| IBM Plex Sans Thai Latin | `--font-plex-sans-thai` | `fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-{400,500,600}-normal.woff2` |
| IBM Plex Sans Thai Thai | `--font-plex-sans-thai-th` | `fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-{400,500,600}-normal.woff2` |
| IBM Plex Mono Latin | `--font-plex-mono` | `fonts/ibm-plex-mono/ibm-plex-mono-latin-500-normal.woff2` |

## Harness

None. The test replaces `next/font/local` with a Vitest mock, because the real loader only runs inside a Next.js build (task 05 covers that).

## Tests

Create `tests/fonts-module.test.ts` with exactly this content.

```ts
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import localFont from "next/font/local";
import { describe, expect, it, vi } from "vitest";
import { fontVariableClassNames } from "@/lib/fonts";

vi.mock("next/font/local", () => ({
  default: vi.fn((options: { variable: string }) => ({ variable: `cls${options.variable}` })),
}));

type FontCall = {
  src: { path: string; weight: string; style: string }[];
  variable: string;
  display: string;
  preload: boolean;
  fallback: string[];
  adjustFontFallback?: boolean;
};

const recordedCalls = vi
  .mocked(localFont)
  .mock.calls.map(([options]) => options as unknown as FontCall);

function calls(): FontCall[] {
  return recordedCalls;
}

function byVariable(variable: string): FontCall {
  const found = calls().find((call) => call.variable === variable);
  if (found === undefined) {
    throw new Error(`no localFont call with variable ${variable}`);
  }
  return found;
}

function woff2OnDisk(): string[] {
  const names: string[] = [];
  for (const folder of readdirSync("fonts")) {
    for (const file of readdirSync(join("fonts", folder))) {
      if (file.endsWith(".woff2")) {
        names.push(`fonts/${folder}/${file}`);
      }
    }
  }
  return names.sort();
}

describe("src/lib/fonts.ts", () => {
  it("exports the five variable class names joined by spaces", () => {
    expect(fontVariableClassNames.split(" ")).toEqual([
      "cls--font-bai-jamjuree",
      "cls--font-bai-jamjuree-th",
      "cls--font-plex-sans-thai",
      "cls--font-plex-sans-thai-th",
      "cls--font-plex-mono",
    ]);
  });

  it("calls next/font/local once per family and subset", () => {
    expect(calls().map((call) => call.variable)).toEqual([
      "--font-bai-jamjuree",
      "--font-bai-jamjuree-th",
      "--font-plex-sans-thai",
      "--font-plex-sans-thai-th",
      "--font-plex-mono",
    ]);
  });

  it("loads the weights used in the mockup", () => {
    const weights = (variable: string) => byVariable(variable).src.map((file) => file.weight);
    expect(weights("--font-bai-jamjuree")).toEqual(["500", "600", "700"]);
    expect(weights("--font-bai-jamjuree-th")).toEqual(["500", "600", "700"]);
    expect(weights("--font-plex-sans-thai")).toEqual(["400", "500", "600"]);
    expect(weights("--font-plex-sans-thai-th")).toEqual(["400", "500", "600"]);
    expect(weights("--font-plex-mono")).toEqual(["500"]);
  });

  it("points every source at a committed local woff2 file", () => {
    for (const call of calls()) {
      for (const file of call.src) {
        expect(file.path).toMatch(/^\.\.\/\.\.\/fonts\/[a-z-]+\/[a-z0-9-]+\.woff2$/);
        expect(existsSync(resolve("src/lib", file.path)), file.path).toBe(true);
        expect(file.style).toBe("normal");
      }
    }
  });

  it("uses every committed woff2 file exactly once", () => {
    const used = calls()
      .flatMap((call) => call.src.map((file) => file.path.replace("../../", "")))
      .sort();
    expect(used).toEqual(woff2OnDisk());
  });

  it("keeps Latin sources in the Latin call and Thai sources in the Thai call", () => {
    for (const call of calls()) {
      const isThaiCall = call.variable.endsWith("-th");
      for (const file of call.src) {
        expect(/-thai-\d{3}-normal\.woff2$/.test(file.path), file.path).toBe(isThaiCall);
      }
    }
  });

  it("never preloads, always swaps, and adds no system fallback list", () => {
    for (const call of calls()) {
      expect(call.preload).toBe(false);
      expect(call.display).toBe("swap");
      expect(call.fallback).toEqual([]);
    }
  });

  it("turns off the size-adjusted fallback face for the Thai calls only", () => {
    expect(byVariable("--font-bai-jamjuree-th").adjustFontFallback).toBe(false);
    expect(byVariable("--font-plex-sans-thai-th").adjustFontFallback).toBe(false);
    expect(byVariable("--font-bai-jamjuree").adjustFontFallback).toBeUndefined();
    expect(byVariable("--font-plex-sans-thai").adjustFontFallback).toBeUndefined();
    expect(byVariable("--font-plex-mono").adjustFontFallback).toBeUndefined();
  });
});
```

## Red

```bash
npx vitest run tests/fonts-module.test.ts
```

Expected: the file fails to load. `Error: Failed to resolve import "@/lib/fonts" from "tests/fonts-module.test.ts". Does the file exist?`, then `Test Files  1 failed (1)` and `Tests  no tests`.

## Implementation

Create `src/lib/fonts.ts` with exactly this content. `next/font/local` needs literal arguments, so the five calls are written out in full on purpose. Do not wrap them in a helper and do not merge them.

```ts
// Each Thai-capable family is loaded as two next/font/local calls, one per subset. next/font cannot
// set a unicode-range per file, so globals.css lists the Latin face first and the Thai face second,
// and the browser picks the face for each glyph. IBM Plex Mono has no Thai glyphs and loads Latin only.

import localFont from "next/font/local";

const baiJamjureeLatin = localFont({
  src: [
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bai-jamjuree",
  display: "swap",
  preload: false,
  fallback: [],
});

const baiJamjureeThai = localFont({
  src: [
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bai-jamjuree-th",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const plexSansThaiLatin = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-plex-sans-thai",
  display: "swap",
  preload: false,
  fallback: [],
});

const plexSansThaiThai = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-plex-sans-thai-th",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const plexMono = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-mono/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
  fallback: [],
});

export const fontVariableClassNames: string = [
  baiJamjureeLatin.variable,
  baiJamjureeThai.variable,
  plexSansThaiLatin.variable,
  plexSansThaiThai.variable,
  plexMono.variable,
].join(" ");
```

## Green

```bash
npx vitest run tests/fonts-module.test.ts
```

Expected: `Test Files  1 passed (1)` and `Tests  8 passed (8)`.

## Check

```bash
npm run check
npm test
```

Expected: both exit 0. If Biome reports formatting differences in `src/lib/fonts.ts` or the test, run `npx biome check --write src/lib/fonts.ts tests/fonts-module.test.ts`, then re-run both commands. Do not change any value or path while doing so. If `tsc` rejects an option name, stop and report the exact message; do not remove an option to make it pass.

## Done when

- `src/lib/fonts.ts` exports only `fontVariableClassNames`.
- No other file changed. Report the test totals. Do not commit.
