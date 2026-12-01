import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { fontVariableClassNames } from "@/lib/fonts";
import { LOCALES, type Locale } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams(): { lang: Locale }[] {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocalePageProps & { children: ReactNode }) {
  const lang = readLocale((await params).lang);
  return (
    <html lang={lang} className={fontVariableClassNames}>
      <body className="min-h-screen bg-bg font-sans text-text">
        <SkipLink lang={lang} />
        <Header lang={lang} />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto min-h-[50vh] max-w-6xl space-y-8 px-5 py-12"
        >
          {children}
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
