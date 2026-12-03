import { afterEach, expect, it, vi } from "vitest";
import { loadProjects } from "../src/lib/content";
import { buildPageMetadata, listSitePaths } from "../src/lib/seo";

const origin = "https://riw-portfolio.vercel.app";
afterEach(() => {
  vi.unstubAllEnvs();
});

it("lists locale-less paths for the shipped inventory", () => {
  expect(listSitePaths()).toEqual([
    "/",
    "/about/",
    "/projects/",
    ...loadProjects().map(({ slug }) => `/projects/${slug}/`),
  ]);
});
it("produces self-canonical Thai and path-specific English fallback", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  const meta = buildPageMetadata({ lang: "th", path: "/about/", title: "เกี่ยวกับ" });
  expect(meta.title).toBe("เกี่ยวกับ | Riw.CV");
  expect(meta.description).toContain("พอร์ตโฟลิโอ");
  expect(meta.alternates).toEqual({
    canonical: origin + "/th/about/",
    languages: {
      en: origin + "/en/about/",
      th: origin + "/th/about/",
      "x-default": origin + "/en/about/",
    },
  });
});
it("uses the suffix alone on the home page and fails on a missing origin", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  expect(buildPageMetadata({ lang: "en", path: "/" }).title).toBe("Riw.CV");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  expect(() => buildPageMetadata({ lang: "en", path: "/" })).toThrow("NEXT_PUBLIC_SITE_URL");
});
