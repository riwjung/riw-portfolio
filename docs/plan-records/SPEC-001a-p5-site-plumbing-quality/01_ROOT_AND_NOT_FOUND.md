---
model: sonnet
effort: medium
reason: Three complete route files and one precise config addition; the chosen multiple-root design is already approved.
---

# Task 01: Root redirect and global 404

Read `00_OVERVIEW.md`. p4 must be complete. Read the installed Next.js guides `01-app/03-api-reference/03-file-conventions/{route-groups,not-found}.md` before applying.

## Harness

Use p4's export-test helpers. No new runner or browser setup.

## Tests

Create `tests/build/root-and-not-found.test.ts`:

```ts
// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readOutText } from "../helpers/build-output";

function documentFor(path: string): Document {
  return new DOMParser().parseFromString(readOutText(path), "text/html");
}

describe("root and global 404 export", () => {
  it("makes the local redirect explicit and noindex", () => {
    const doc = documentFor("index.html");
    expect(doc.querySelector('meta[http-equiv="refresh"]')?.getAttribute("content")).toBe(
      "0; url=/en/",
    );
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector('a[href="/en/"]')?.textContent).toBe("Continue to the site");
    expect(doc.querySelector("a")?.getAttribute("href")).toBe("#main");
  });

  it("exports a styled bilingual noindex 404 with home links", () => {
    const doc = documentFor("404.html");
    expect(doc.querySelector('link[rel="stylesheet"]')).not.toBeNull();
    expect(doc.documentElement.className).not.toBe("");
    expect(doc.querySelectorAll('section[lang="en"]')).toHaveLength(1);
    expect(doc.querySelectorAll('section[lang="th"]')).toHaveLength(1);
    expect(doc.querySelector('section[lang="en"] a')?.getAttribute("href")).toBe("/en/");
    expect(doc.querySelector('section[lang="th"] a')?.getAttribute("href")).toBe("/th/");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
```

## Red

Run `npm run build`, then `npm run test:build -- tests/build/root-and-not-found.test.ts`. The absent root or unstyled default 404 fails. If the pre-p5 build cannot export a missing `/`, record that expected failure instead; do not require a broken intermediate export to succeed.

## Implementation

Create `src/app/(root)/layout.tsx`:

```tsx
import { fontVariableClassNames } from "@/lib/fonts";
import "../globals.css";

export default function RedirectLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariableClassNames}>
      <body className="min-h-screen bg-bg font-sans text-text">{children}</body>
    </html>
  );
}
```

Create `src/app/(root)/page.tsx`:

```tsx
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
```

Create `src/app/global-not-found.tsx`:

```tsx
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
```

In the existing `next.config.ts`, insert this property immediately after `images: { unoptimized: true },`:

```ts
  experimental: { globalNotFound: true },
```

Preserve p2's `getSiteUrl()` call, all imports, static output, trailing slash and Turbopack configuration. No Next.js `redirects()` or runtime redirect API is added.

## Green

Format the three route files and the test with Biome, then run `npm run check`, `npm test`, `npm run build`, and `npm run test:build`. Both new export checks and all earlier tests pass. The exported 404 includes its own stylesheet and font variable classes. The Verifier must also inspect the final browser rendering under p5 task 04.
