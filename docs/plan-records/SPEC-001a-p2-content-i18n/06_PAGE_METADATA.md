---
model: sonnet
effort: medium
reason: Static path enumeration and metadata for both locales.
---

# Build page metadata and enumerate site paths

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use the shipped project and dictionaries. Stub the origin for each test.

## Tests

### `tests/seo.test.ts`

```ts
import { afterEach, expect, it, vi } from "vitest";
import { buildPageMetadata, listSitePaths } from "../src/lib/seo";

const origin = "https://riw-portfolio.vercel.app";
afterEach(() => {
  vi.unstubAllEnvs();
});

it("lists locale-less paths for the shipped inventory", () => {
  expect(listSitePaths()).toEqual(["/", "/about/", "/projects/", "/projects/maemorkratai-tarot/"]);
});
it("produces self-canonical Thai and path-specific English fallback", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  const meta = buildPageMetadata({ lang: "th", path: "/about/", title: "เกี่ยวกับ" });
  expect(meta.title).toBe("เกี่ยวกับ | Riw");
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
  expect(buildPageMetadata({ lang: "en", path: "/" }).title).toBe("Riw");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  expect(() => buildPageMetadata({ lang: "en", path: "/" })).toThrow("NEXT_PUBLIC_SITE_URL");
});
```


## Red

Run `npm test -- tests/seo.test.ts`. Expect collection to fail on the missing seo module.

## Implementation

### `src/lib/seo.ts`

```ts
import type { Metadata } from "next";
import { loadProjects } from "./content";
import { DEFAULT_LOCALE, getDictionary, type Locale, localePath } from "./i18n";
import { absoluteUrl } from "./site-url";

export function listSitePaths(): string[] {
  return ["/", "/about/", "/projects/", ...loadProjects().map(({ slug }) => `/projects/${slug}/`)];
}

export function buildPageMetadata(args: { lang: Locale; path: string; title?: string }): Metadata {
  const { lang, path, title } = args;
  const dictionary = getDictionary(lang);
  const suffix = dictionary["meta.titleSuffix"];
  const languages = {
    en: absoluteUrl(localePath("en", path)),
    th: absoluteUrl(localePath("th", path)),
  };
  return {
    title: title ? `${title} | ${suffix}` : suffix,
    description: dictionary["meta.description"],
    alternates: {
      canonical: languages[lang],
      languages: { ...languages, "x-default": languages[DEFAULT_LOCALE] },
    },
  };
}
```


## Green

Run `npx biome check --write tests/seo.test.ts src/lib/seo.ts` then `npm test -- tests/seo.test.ts`. Expect three passing tests.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
