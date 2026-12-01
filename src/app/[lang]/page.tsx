import { loadProfile } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  return buildPageMetadata({ lang: readLocale((await params).lang), path: "/" });
}

export default async function Home({ params }: LocalePageProps) {
  const dict = getDictionary(readLocale((await params).lang));
  return (
    <>
      <h1 className="font-display text-4xl font-bold">{loadProfile().name}</h1>
      <section id="contact">
        <h2 className="font-display text-2xl">{dict["nav.contact"]}</h2>
      </section>
    </>
  );
}
