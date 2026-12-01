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
