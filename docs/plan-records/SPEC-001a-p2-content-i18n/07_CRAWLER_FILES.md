---
model: sonnet
effort: medium
reason: Two static metadata routes and content validation at export.
---

# Export sitemap.xml and robots.txt

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use Vitest module spies to simulate invalid content while retaining the real path enumeration.

## Tests

### `tests/crawler-files.test.ts`

```ts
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

it("emits eight absolute localized URLs and allows crawling", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  expect(sitemapMode).toBe("force-static");
  expect(robotsMode).toBe("force-static");
  const paths = ["/", "/about/", "/projects/", "/projects/maemorkratai-tarot/"];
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
```


## Red

Run `npm test -- tests/crawler-files.test.ts`. Expect missing route modules.

## Implementation

### `src/app/sitemap.ts`

```ts
import type { MetadataRoute } from "next";
import { loadDictionary, loadProfile } from "../lib/content";
import { LOCALES, localePath } from "../lib/i18n";
import { listSitePaths } from "../lib/seo";
import { absoluteUrl } from "../lib/site-url";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // Validate every content collection during export, including fields unused by a skeleton page.
  loadProfile();
  const paths = listSitePaths();
  return LOCALES.flatMap((lang) => {
    loadDictionary(lang);
    return paths.map((path) => ({ url: absoluteUrl(localePath(lang, path)) }));
  });
}
```

### `src/app/robots.ts`

```ts
import type { MetadataRoute } from "next";
import { absoluteUrl } from "../lib/site-url";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: absoluteUrl("/sitemap.xml") };
}
```


## Green

Run `npx biome check --write tests/crawler-files.test.ts src/app/sitemap.ts src/app/robots.ts` and `npm test -- tests/crawler-files.test.ts`. Expect two passing tests. Run `npm run build` and inspect `out/sitemap.xml` and `out/robots.txt`. Expect eight locale URLs and a sitemap directive. p5 checks the serialized files in AC19 after p4 supplies the pages.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
