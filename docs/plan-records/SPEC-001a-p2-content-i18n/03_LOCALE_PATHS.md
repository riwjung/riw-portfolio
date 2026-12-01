---
model: sonnet
effort: medium
reason: Typed locale helpers for route generation and navigation.
---

# Define locale paths and dictionary types

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use Vitest.

## Tests

### `tests/i18n.test.ts`

```ts
import { expect, it } from "vitest";
import { DEFAULT_LOCALE, isLocale, LOCALES, localePath, swapLocale } from "../src/lib/i18n";

it("accepts the two exact locale segments", () => {
  expect(LOCALES).toEqual(["en", "th"]);
  expect(DEFAULT_LOCALE).toBe("en");
  expect(isLocale("th")).toBe(true);
  expect(isLocale("TH")).toBe(false);
  expect(isLocale("fr")).toBe(false);
});
it("normalizes leading and trailing route separators", () => {
  expect(localePath("en")).toBe("/en/");
  expect(localePath("en", "/")).toBe("/en/");
  expect(localePath("th", "about")).toBe("/th/about/");
  expect(localePath("th", "/projects/sample/")).toBe("/th/projects/sample/");
});
it("switches the first locale segment and preserves project slugs", () => {
  expect(swapLocale("/en/projects/en/", "th")).toBe("/th/projects/en/");
  expect(swapLocale("/th/", "en")).toBe("/en/");
  expect(() => swapLocale("/unknown/about/", "th")).toThrow("locale");
});
```


## Red

Run `npm test -- tests/i18n.test.ts`. Expect the missing i18n module to fail collection.

## Implementation

### `src/lib/i18n.ts`

```ts
import type en from "../../content/dictionaries/en.json";

export const LOCALES = ["en", "th"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export type DictionaryKey = keyof typeof en;
export type Dictionary = Readonly<Record<DictionaryKey, string>>;

export function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function localePath(lang: Locale, path = "/"): string {
  return `/${[lang, ...path.split("/").filter(Boolean)].join("/")}/`;
}

export function swapLocale(pathname: string, target: Locale): string {
  const [current, ...rest] = pathname.split("/").filter(Boolean);
  if (!isLocale(current ?? "")) throw new Error("Expected a locale-prefixed pathname");
  return localePath(target, rest.join("/"));
}
```


## Green

Run `npx biome check --write src/lib/i18n.ts tests/i18n.test.ts` and `npm test -- tests/i18n.test.ts`. Expect three passing tests.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
