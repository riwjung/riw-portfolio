---
model: sonnet
effort: medium
reason: Complete stylesheet and source and compiler tests; no new package or architecture choice.
---

# Task 03: Theme B tokens

Read `00_OVERVIEW.md`. Task 02 defines the five font variables. The stylesheet replaces the current single import. The existing Tailwind 4 compiler and Biome remain in use.

## Harness

No harness addition. `tailwindcss` is already installed. The test uses its installed compiler to check which utilities the theme actually produces, rather than relying only on source text.

## Tests

Create `tests/theme-tokens.test.ts`:

```ts
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const source = readFileSync("src/app/globals.css", "utf8");
const colors = {
  bg: "#f5f6fb",
  surface: "#ffffff",
  panel: "#eceef8",
  line: "#dde0ee",
  "line-strong": "#b9beda",
  text: "#141b4d",
  muted: "#4b527e",
  orange: "#ff7a2f",
  "orange-text": "#c2410c",
  "on-orange": "#141b4d",
  indigo: "#2d3ba8",
  band: "#141b4d",
};

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

async function compiledTheme(): Promise<string> {
  const compiler = await compile(source, {
    base: resolve("src/app"),
    loadStylesheet: async (id, base) => {
      const path =
        id === "tailwindcss" ? require.resolve("tailwindcss/index.css") : resolve(base, id);
      return { path, base: dirname(path), content: readFileSync(path, "utf8") };
    },
  });
  return compiler.build([
    "bg-bg",
    "bg-surface",
    "bg-panel",
    "border-line",
    "border-line-strong",
    "text-text",
    "text-muted",
    "bg-orange",
    "text-orange-text",
    "text-on-orange",
    "text-indigo",
    "bg-band",
    "font-display",
    "font-sans",
    "font-mono",
    "bg-blue-500",
    "text-white",
  ]);
}

describe("Theme B", () => {
  it("replaces the default palette in one static theme block", () => {
    expect(source.match(/@theme\b/g)).toHaveLength(1);
    expect(source).toMatch(/@theme static\s*\{\s*--color-\*: initial;/);
    for (const [name, value] of Object.entries(colors)) {
      expect(source.toLowerCase()).toContain(`--color-${name}: ${value};`);
    }
  });

  it("maps the Latin and Thai faces into the three public font tokens", () => {
    expect(source).toContain(
      "--font-display: var(--font-bai-jamjuree), var(--font-bai-jamjuree-th)",
    );
    expect(source).toContain(
      "--font-sans: var(--font-plex-sans-thai), var(--font-plex-sans-thai-th)",
    );
    expect(source).toContain("--font-mono: var(--font-plex-mono), var(--font-plex-sans-thai-th)");
    expect(source).toContain("background-color: var(--color-bg)");
    expect(source).toContain("color: var(--color-text)");
  });

  it("emits the contracted utilities and retains every colour", async () => {
    const css = await compiledTheme();
    for (const [name, value] of Object.entries(colors)) {
      expect(css.toLowerCase()).toContain(`--color-${name}: ${value}`);
    }
    for (const utility of [
      "bg-bg",
      "text-text",
      "text-orange-text",
      "font-display",
      "font-sans",
      "font-mono",
    ]) {
      expect(css).toContain(`.${utility}`);
    }
    expect(css).not.toContain(".bg-blue-500");
    expect(css).not.toContain(".text-white");
  });

  it("keeps colour literals and default palette classes out of components", () => {
    const violations: string[] = [];
    for (const path of files("src")) {
      if (!/\.(tsx?|css|svg)$/.test(path) || /(?:globals\.css|icon\.svg)$/.test(path)) continue;
      const text = readFileSync(path, "utf8");
      if (/#(?:[\da-f]{6}|[\da-f]{3})\b|\b(?:rgb|rgba|hsl|hsla|oklch)\s*\(/i.test(text)) {
        violations.push(path);
      }
      if (
        /\b(?:bg|text|border|ring|outline|fill|stroke)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/.test(
          text,
        )
      ) {
        violations.push(path);
      }
    }
    expect(violations).toEqual([]);
  });
});
```

## Red

Run `npx vitest run tests/theme-tokens.test.ts`. The token and compiler assertions fail because the current stylesheet has no Theme B block. The source scan may already pass.

## Implementation

Replace `src/app/globals.css`:

```css
@import "tailwindcss";

@theme static {
  --color-*: initial;
  --color-bg: #f5f6fb;
  --color-surface: #ffffff;
  --color-panel: #eceef8;
  --color-line: #dde0ee;
  --color-line-strong: #b9beda;
  --color-text: #141b4d;
  --color-muted: #4b527e;
  --color-orange: #ff7a2f;
  --color-orange-text: #c2410c;
  --color-on-orange: #141b4d;
  --color-indigo: #2d3ba8;
  --color-band: #141b4d;
  --font-display: var(--font-bai-jamjuree), var(--font-bai-jamjuree-th), sans-serif;
  --font-sans: var(--font-plex-sans-thai), var(--font-plex-sans-thai-th), sans-serif;
  --font-mono: var(--font-plex-mono), var(--font-plex-sans-thai-th), monospace;
}

@layer base {
  body {
    background-color: var(--color-bg);
    color: var(--color-text);
  }
}
```

## Green

Run `npx biome check --write tests/theme-tokens.test.ts src/app/globals.css`, then `npx vitest run tests/theme-tokens.test.ts`, `npm run check` and `npm test`. The four tests and all existing checks pass. Formatting changes may only change whitespace and CSS hex case.

## Done when

Only the two listed files changed. Components can use the Shared Contract utilities, and the source scan will catch later colour literals and palette classes.
