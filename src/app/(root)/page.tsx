import type { Metadata } from "next";
import Link from "next/link";
import { SkipLink } from "@/components/SkipLink";
import { getDictionary } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Riw",
  robots: { index: false, follow: true },
};

export default function RedirectPage() {
  const dictionary = getDictionary("en");
  return (
    <>
      <SkipLink lang="en" />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl p-8">
        <meta httpEquiv="refresh" content="0; url=/en/" />
        <h1 className="font-display text-3xl font-semibold">Riw</h1>
        <Link href="/en/" className="text-indigo underline">
          {dictionary["root.redirect"]}
        </Link>
      </main>
    </>
  );
}
