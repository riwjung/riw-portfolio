import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("site icon", () => {
  it("removes the scaffold favicon", () => {
    expect(existsSync("src/app/favicon.ico")).toBe(false);
  });

  it("uses only the two approved colours in a square and dot", () => {
    const text = readFileSync("src/app/icon.svg", "utf8");
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    expect(doc.querySelector("parsererror")).toBeNull();
    expect(doc.documentElement.getAttribute("viewBox")).toBe("0 0 32 32");
    expect(doc.querySelector("rect")?.getAttribute("fill")).toBe("#141B4D");
    expect(doc.querySelector("circle")?.getAttribute("fill")).toBe("#FF7A2F");
    expect([...new Set(text.match(/#[0-9a-f]{6}/gi))].sort()).toEqual(["#141B4D", "#FF7A2F"]);
    expect(doc.querySelector("script, image, foreignObject")).toBeNull();
  });
});
