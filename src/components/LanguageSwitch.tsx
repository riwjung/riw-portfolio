"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

type SwitchProps = {
  lang: Locale;
  label: string;
  targets: Record<string, string>;
};

export function LanguageSwitch({ lang, label, targets }: SwitchProps) {
  const pathname = usePathname();
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return (
    <ul aria-label={label} className="flex items-center gap-2 font-mono text-sm">
      {(["en", "th"] as const).map((locale) => (
        <li key={locale}>
          {locale === "th" && (
            <span className="mr-2 text-muted" aria-hidden="true">
              |
            </span>
          )}
          {locale === lang ? (
            <span aria-current="true" className="font-bold">
              {locale.toUpperCase()}
            </span>
          ) : (
            <Link href={targets[path]} hrefLang={locale} className="text-indigo underline">
              {locale.toUpperCase()}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
