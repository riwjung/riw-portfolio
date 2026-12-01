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
