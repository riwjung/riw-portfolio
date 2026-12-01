// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readOutText } from "../helpers/build-output";

function documentFor(path: string): Document {
  return new DOMParser().parseFromString(readOutText(path), "text/html");
}

describe("root and global 404 export", () => {
  it("makes the local redirect explicit and noindex", () => {
    const doc = documentFor("index.html");
    expect(doc.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content")).toBe(
      "0; url=/en/",
    );
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector('a[href="/en/"]')?.textContent).toBe("Continue to the site");
    expect(doc.querySelector("a")?.getAttribute("href")).toBe("#main");
  });

  it("exports a styled bilingual noindex 404 with home links", () => {
    const doc = documentFor("404.html");
    expect(doc.querySelector('link[rel="stylesheet"]')).not.toBeNull();
    expect(doc.documentElement.className).not.toBe("");
    expect(doc.querySelectorAll('section[lang="en"]')).toHaveLength(1);
    expect(doc.querySelectorAll('section[lang="th"]')).toHaveLength(1);
    expect(doc.querySelector('section[lang="en"] a')?.getAttribute("href")).toBe("/en/");
    expect(doc.querySelector('section[lang="th"] a')?.getAttribute("href")).toBe("/th/");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
