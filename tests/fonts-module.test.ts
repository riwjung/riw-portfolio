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
