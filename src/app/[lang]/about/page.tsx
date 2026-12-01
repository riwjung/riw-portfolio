import { getDictionary } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  return buildPageMetadata({ lang, path: "/about/", title: getDictionary(lang)["page.about"] });
}

export default async function About({ params }: LocalePageProps) {
  const dict = getDictionary(readLocale((await params).lang));
  return <h1 className="font-display text-4xl font-bold">{dict["page.about"]}</h1>;
}
