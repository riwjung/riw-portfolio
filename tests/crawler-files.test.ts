import { afterEach, expect, it, vi } from "vitest";
import en from "../content/dictionaries/en.json";
import robots, { dynamic as robotsMode } from "../src/app/robots";
import sitemap, { dynamic as sitemapMode } from "../src/app/sitemap";
import * as content from "../src/lib/content";

const origin = "https://riw-portfolio.vercel.app";
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("emits an absolute localized URL for every page and allows crawling", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  expect(sitemapMode).toBe("force-static");
  expect(robotsMode).toBe("force-static");
  const paths = [
    "/",
    "/about/",
    "/projects/",
    ...content.loadProjects().map(({ slug }) => `/projects/${slug}/`),
  ];
  expect(sitemap()).toEqual(
    ["en", "th"].flatMap((lang) => paths.map((path) => ({ url: origin + "/" + lang + path }))),
  );
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin + "/sitemap.xml",
  });
});
it("propagates profile and translation validation failures during export", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  const profile = vi.spyOn(content, "loadProfile").mockImplementation(() => {
    throw new Error("profile.cv");
  });
  expect(sitemap).toThrow("profile.cv");
  profile.mockRestore();
  const dictionary = vi.spyOn(content, "loadDictionary");
  dictionary.mockImplementation((lang) => {
    if (lang === "th") throw new Error("th.json: nav.menu");
    return en;
  });
  expect(sitemap).toThrow("th.json: nav.menu");
});
