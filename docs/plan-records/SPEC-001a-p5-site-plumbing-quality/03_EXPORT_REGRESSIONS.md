---
model: sonnet
effort: medium
reason: Full export acceptance tests using the earlier build harness, including privacy and asset-origin failures.
---

# Task 03: Inspect every exported file

Read `00_OVERVIEW.md`. Tasks 01 and 02 and p4's `test:build` harness must be in place. These tests inspect actual built artifacts, never source mocks.

## Harness

Use `tests/helpers/build-output.ts`. This file requests jsdom explicitly for DOM parsing. The build-test config must load `.env.local` or receive `NEXT_PUBLIC_SITE_URL` from the calling environment. Do not add a fallback origin in application code or exclude files from the privacy check.

## Tests

Create `tests/build/site-plumbing.test.ts`:

```ts
// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadProfile, loadProjects } from "@/lib/content";
import { LOCALES, localePath } from "@/lib/i18n";
import { listSitePaths } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { listOutFiles, readOutBytes, readOutText } from "../helpers/build-output";

const origin = getSiteUrl();
const files = listOutFiles();
const pages = LOCALES.flatMap((lang) =>
  listSitePaths().map((path) => ({ lang, path, url: localePath(lang, path) })),
);
const profile = loadProfile();
const footerLinks = new Set([profile.contacts.linkedin, profile.contacts.github]);
const projectLinks = new Map(
  loadProjects().map(({ slug, links }) => [slug, new Set(links.map(({ url }) => url))]),
);

function html(path: string): Document {
  return new DOMParser().parseFromString(readOutText(path), "text/html");
}

function normalizeColor(value: string): string {
  const element = document.createElement("span");
  element.style.color = value;
  document.body.append(element);
  const result = getComputedStyle(element).color;
  element.remove();
  return result;
}

describe("complete static export", () => {
  it("exports exactly the expected locale pages with the right document languages", () => {
    expect(pages).toHaveLength(8);
    const expectedFiles = pages.map((page) => `${page.url.slice(1)}index.html`).sort();
    const localizedFiles = files.filter((file) => /^(?:en|th)\/.*index\.html$/.test(file)).sort();
    expect(localizedFiles).toEqual(expectedFiles);
    expect(files.filter((file) => /^[a-z]{2}\/.*index\.html$/.test(file))).toHaveLength(8);
    for (const page of pages) {
      expect(html(`${page.url.slice(1)}index.html`).documentElement.lang).toBe(page.lang);
    }
  });

  it("never emits a full contact address or telephone sequence in any artifact", () => {
    const phone = ["088", "267", "6788"];
    const forbidden = [
      ["sawettachatsuthum", "gmail.com"].join("@"),
      phone.join("-"),
      phone.join(""),
      `+66${phone.join("").slice(1)}`,
    ].map((value) => Buffer.from(value));
    const failures: string[] = [];
    for (const file of files) {
      const bytes = Buffer.from(readOutBytes(file));
      if (forbidden.some((value) => bytes.includes(value))) failures.push(file);
    }
    expect(failures, "only file names are reported; never print contact bytes").toEqual([]);
  });

  it("keeps resources on the site origin and secures every allowed external link", () => {
    const failures: string[] = [];
    for (const file of files.filter((name) => name.endsWith(".html"))) {
      const doc = html(file);
      for (const element of doc.querySelectorAll("[src], [href], [srcset]")) {
        const entries = [element.getAttribute("src"), element.getAttribute("href")];
        const srcset = element.getAttribute("srcset");
        if (srcset)
          entries.push(...srcset.split(",").map((entry) => entry.trim().split(/\s+/)[0] ?? ""));
        for (const raw of entries) {
          if (!raw || raw.startsWith("#")) continue;
          if (element.tagName === "IMG" && raw.startsWith("data:image/")) continue;
          const url = new URL(raw, `${origin}/${file}`);
          if (url.origin === origin) continue;
          const slug = /^(?:en|th)\/projects\/([^/]+)\/index\.html$/.exec(file)?.[1];
          const allowed = element.closest("footer")
            ? footerLinks.has(url.href)
            : slug !== undefined &&
              element.closest("main") !== null &&
              projectLinks.get(slug)?.has(url.href);
          if (
            element.tagName !== "A" ||
            !allowed ||
            element.getAttribute("target") !== "_blank" ||
            element.getAttribute("rel") !== "noopener noreferrer"
          ) {
            failures.push(file);
          }
        }
      }
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it("keeps stylesheet resources on the site origin", () => {
    const references = /\burl\(\s*["']?([^"')\s]+)["']?\s*\)|@import\s*["']([^"']+)["']/gi;
    for (const file of files.filter((name) => name.endsWith(".css"))) {
      const css = readOutText(file);
      for (const entry of css.matchAll(references)) {
        const raw = entry[1] ?? entry[2];
        if (raw.startsWith("data:") || raw.startsWith("#")) continue;
        expect(new URL(raw, `${origin}/${file}`).origin, file).toBe(origin);
      }
    }
  });

  it("emits correct canonicals, titles, descriptions and language alternates", () => {
    for (const page of pages) {
      const doc = html(`${page.url.slice(1)}index.html`);
      expect(doc.title.trim()).not.toBe("");
      expect(
        doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim(),
      ).toBeTruthy();
      expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        `${origin}${page.url}`,
      );
      for (const lang of LOCALES) {
        expect(doc.querySelector(`link[hreflang="${lang}"]`)?.getAttribute("href")).toBe(
          `${origin}${localePath(lang, page.path)}`,
        );
      }
      expect(doc.querySelector('link[hreflang="x-default"]')?.getAttribute("href")).toBe(
        `${origin}${localePath("en", page.path)}`,
      );
    }
  });

  it("lists all eight pages and omits root in the sitemap, and declares it in robots", () => {
    const sitemap = new DOMParser().parseFromString(readOutText("sitemap.xml"), "application/xml");
    expect(sitemap.querySelector("parsererror")).toBeNull();
    expect(
      [...sitemap.querySelectorAll("url > loc")].map((node) => node.textContent).sort(),
    ).toEqual(pages.map((page) => `${origin}${page.url}`).sort());
    expect(readOutText("robots.txt")).toContain(`Sitemap: ${origin}/sitemap.xml`);
    expect(readOutText("robots.txt")).toMatch(/Allow:\s*\//);
    expect(readOutText("robots.txt")).not.toMatch(/Disallow:\s*\/\s*$/m);
  });

  it("keeps every Theme B custom-property value after CSS optimization", () => {
    const css = files
      .filter((file) => file.endsWith(".css"))
      .map(readOutText)
      .join("\n");
    const colors = {
      bg: "#F5F6FB",
      surface: "#FFFFFF",
      panel: "#ECEEF8",
      line: "#DDE0EE",
      "line-strong": "#B9BEDA",
      text: "#141B4D",
      muted: "#4B527E",
      orange: "#FF7A2F",
      "orange-text": "#C2410C",
      "on-orange": "#141B4D",
      indigo: "#2D3BA8",
      band: "#141B4D",
    };
    for (const [name, expected] of Object.entries(colors)) {
      const match = css.match(new RegExp(`--color-${name}\\s*:\\s*([^;}]+)`));
      expect(match, `missing token ${name}`).not.toBeNull();
      expect(normalizeColor(match?.[1] ?? ""), name).toBe(normalizeColor(expected));
    }
  });

  it("ships woff2-only fonts under _next and keeps all family provenance", () => {
    const fonts = files.filter((file) => /\.(?:woff2?|ttf|otf|eot)$/.test(file));
    expect(fonts).toHaveLength(13);
    for (const file of fonts) {
      expect(file).toMatch(/^_next\/.*\.woff2$/);
      expect(Buffer.from(readOutBytes(file)).subarray(0, 4).toString("latin1")).toBe("wOF2");
    }
    for (const file of files.filter((name) => name.endsWith(".css"))) {
      for (const match of readOutText(file).matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) {
        const url = new URL(match[1] ?? "", `${origin}/${file}`);
        expect(url.origin).toBe(origin);
        expect(url.pathname).toMatch(/^\/_next\//);
      }
    }
    for (const family of ["bai-jamjuree", "ibm-plex-sans-thai", "ibm-plex-mono"]) {
      expect(readFileSync(`fonts/${family}/OFL.txt`, "utf8")).toContain("SIL OPEN FONT LICENSE");
      const provenance = readFileSync(`fonts/${family}/SOURCE.md`, "utf8");
      expect(provenance).toContain(`@fontsource/${family}`);
      expect(provenance).toContain("5.3.0");
    }
  });

  it("uses the approved icon on every real page and removes favicon.ico", () => {
    expect(files.some((file) => file.endsWith("favicon.ico"))).toBe(false);
    const icon = readOutText("icon.svg");
    expect([...new Set(icon.match(/#[\da-f]{6}/gi))].sort()).toEqual(["#141B4D", "#FF7A2F"]);
    for (const page of pages) {
      const doc = html(`${page.url.slice(1)}index.html`);
      const icons = [...doc.querySelectorAll('link[rel="icon"]')];
      expect(
        icons.some(
          (node) => new URL(node.getAttribute("href") ?? "", origin).pathname === "/icon.svg",
        ),
      ).toBe(true);
    }
  });
});
```

## Red

Run `npm run test:build -- tests/build/site-plumbing.test.ts`. A missing or stale export fails. If all tests already pass against the correctly implemented earlier tasks, record that this task adds acceptance regressions over existing behavior and has no new application implementation. The behavior's red evidence belongs to task 01 and the earlier owner plans. Do not manufacture a failure or change the working export to produce one.

## Implementation

No application behavior is introduced by this task. Repairing a failing acceptance check requires the relevant earlier plan to correct its supplied code through the deviation workflow. Do not relax an assertion or add exceptions to make a failing export pass.

## Green

Format the test with Biome. Run `npm run check`, `npm test`, `npm run build`, then `npm run test:build`. Unit tests must remain independent of `out/`. All new assertions pass. A privacy failure reports file paths only. Actual live redirects and hosted SEO remain deployment evidence.
