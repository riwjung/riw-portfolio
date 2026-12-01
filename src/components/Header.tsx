import Link from "next/link";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { MobileMenu } from "@/components/MobileMenu";
import { loadProfile } from "@/lib/content";
import { getDictionary, type Locale, localePath, swapLocale } from "@/lib/i18n";
import { listSitePaths } from "@/lib/seo";

export function Header({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const { cv } = loadProfile();
  const home = localePath(lang);
  const other = lang === "en" ? "th" : "en";
  const targets = Object.fromEntries(
    listSitePaths().map((path) => {
      const here = localePath(lang, path);
      return [here, swapLocale(here, other)];
    }),
  );
  const links = (
    <nav aria-label={dict["nav.menu"]} className="flex flex-col gap-4 md:flex-row md:items-center">
      <Link href={localePath(lang, "/about/")}>{dict["nav.about"]}</Link>
      <Link href={localePath(lang, "/projects/")}>{dict["nav.projects"]}</Link>
      <Link href={`${home}#contact`}>{dict["nav.contact"]}</Link>
      <LanguageSwitch lang={lang} label={dict["nav.language"]} targets={targets} />
      <a href={cv} download className="rounded bg-orange px-4 py-2 font-semibold text-on-orange">
        {dict["cta.cv"]}
      </a>
    </nav>
  );
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link
          href={home}
          aria-label={dict["nav.home"]}
          className="inline-flex items-baseline gap-1 font-display text-2xl font-bold"
        >
          Riw
          <span aria-hidden="true" className="size-2 rounded-full bg-orange" />
        </Link>
        <div className="hidden md:block">{links}</div>
        <MobileMenu label={dict["nav.menu"]}>{links}</MobileMenu>
      </div>
    </header>
  );
}
