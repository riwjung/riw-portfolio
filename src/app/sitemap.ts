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
