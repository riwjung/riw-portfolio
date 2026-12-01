import { getDictionary, type Locale } from "@/lib/i18n";

export function SkipLink({ lang }: { lang: Locale }) {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:p-3 focus:text-indigo"
    >
      {getDictionary(lang)["nav.skip"]}
    </a>
  );
}
