import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { SocialBar } from "@/components/SocialBar";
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
    // Browser integrations can add font variables to the root before hydration.
    <html lang={lang} className={fontVariableClassNames} suppressHydrationWarning>
      <body className="min-h-screen bg-bg font-sans text-text">
        <SkipLink lang={lang} />
        <Header lang={lang} />
        <main id="main" tabIndex={-1} className="min-h-[50vh] focus:outline-none">
          {children}
        </main>
        <SocialBar lang={lang} />
        <Footer lang={lang} />
      </body>
    </html>
  );
}
