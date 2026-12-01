import type { Metadata } from "next";
import Link from "next/link";
import { SkipLink } from "@/components/SkipLink";
import { fontVariableClassNames } from "@/lib/fonts";
import { getDictionary, localePath } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found | Riw",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  const en = getDictionary("en");
  const th = getDictionary("th");
  return (
    <html lang="en" className={fontVariableClassNames}>
      <body className="min-h-screen bg-bg font-sans text-text">
        <SkipLink lang="en" />
        <main id="main" tabIndex={-1} className="mx-auto min-h-screen max-w-3xl space-y-10 p-8">
          <section lang="en" aria-labelledby="not-found-en" className="space-y-4">
            <h1 id="not-found-en" className="font-display text-3xl font-semibold">
              {en["notFound.title"]}
            </h1>
            <p>{en["notFound.body"]}</p>
            <Link href={localePath("en")} className="text-indigo underline">
              {en["notFound.home"]}
            </Link>
          </section>
          <section lang="th" aria-labelledby="not-found-th" className="space-y-4">
            <h2 id="not-found-th" className="font-display text-3xl font-semibold">
              {th["notFound.title"]}
            </h2>
            <p>{th["notFound.body"]}</p>
            <Link href={localePath("th")} className="text-indigo underline">
              {th["notFound.home"]}
            </Link>
          </section>
        </main>
      </body>
    </html>
  );
}
