import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const source = readFileSync("src/app/globals.css", "utf8");
const colors = {
  bg: "#f9f5f4",
  "bg-mid": "#fcf9f8",
  "bg-end": "#f5f6fb",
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
    expect(source).toContain("background-image: linear-gradient(");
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
