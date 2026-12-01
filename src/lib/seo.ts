import type { Metadata } from "next";
import { loadProjects } from "./content";
import { DEFAULT_LOCALE, getDictionary, type Locale, localePath } from "./i18n";
import { absoluteUrl } from "./site-url";

export function listSitePaths(): string[] {
  return ["/", "/about/", "/projects/", ...loadProjects().map(({ slug }) => `/projects/${slug}/`)];
}

export function buildPageMetadata(args: {
  lang: Locale;
  path: string;
  title?: string;
  description?: string;
}): Metadata {
  const { lang, path, title } = args;
  const dictionary = getDictionary(lang);
  const suffix = dictionary["meta.titleSuffix"];
  const languages = {
    en: absoluteUrl(localePath("en", path)),
    th: absoluteUrl(localePath("th", path)),
  };
  const fullTitle = title ? `${title} | ${suffix}` : suffix;
  const description = args.description ?? dictionary["meta.description"];
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url: languages[lang],
      siteName: suffix,
      locale: lang === "th" ? "th_TH" : "en_US",
      type: "website",
    },
    alternates: {
      canonical: languages[lang],
      languages: { ...languages, "x-default": languages[DEFAULT_LOCALE] },
    },
  };
}
