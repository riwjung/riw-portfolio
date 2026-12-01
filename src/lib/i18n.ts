import type en from "../../content/dictionaries/en.json";
import { loadDictionary } from "./content";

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

export function getDictionary(lang: Locale): Dictionary {
  return loadDictionary(lang);
}
