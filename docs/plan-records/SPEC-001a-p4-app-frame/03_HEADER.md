---
model: sonnet
effort: medium
reason: Test static navigation and preserve native popover behavior across client navigation.
---

# Header, menu and skip link

Read `00_OVERVIEW.md` first.

## Harness

Use server rendering in Vitest for markup and destination checks. Mock only the current pathname. Task 04 covers native focus, desktop resize and link activation in Chromium.

`next.config.ts` enables `trailingSlash: true`, which Next injects during builds via `process.env.__NEXT_TRAILING_SLASH`. Configure `test.env.__NEXT_TRAILING_SLASH` in `vitest.config.mts` so `next/link` preserves trailing slashes under Vitest without mocking `next/link`. See the [deviation record](../../battlegrounds/SPEC-001a-p4-app-frame/03_HEADER/deviation.md). On a deviation retry where `tests/frame-header.test.tsx` and the four `src/components/*.tsx` files already exist on disk, verify their contents match the blocks below and apply only the `vitest.config.mts` edit.

## Tests


`tests/frame-header.test.tsx`

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { Header } from "@/components/Header";
import { SkipLink } from "@/components/SkipLink";
import { loadProfile, loadProjects } from "@/lib/content";
import { getDictionary, type Locale, localePath } from "@/lib/i18n";

const route = vi.hoisted(() => ({ pathname: "/en/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

it.each([
  "en",
  "th",
] as const)("renders both navigation variants in %s before hydration", (lang: Locale) => {
  const other = lang === "en" ? "th" : "en";
  const path = `/projects/${loadProjects()[0].slug}/`;
  route.pathname = localePath(lang, path);
  const dict = getDictionary(lang);
  const doc = new DOMParser().parseFromString(
    renderToStaticMarkup(
      <>
        <SkipLink lang={lang} />
        <Header lang={lang} />
      </>,
    ),
    "text/html",
  );
  expect(doc.querySelector("a")?.getAttribute("href")).toBe("#main");
  expect(doc.querySelector("header > div > a")?.getAttribute("aria-label")).toBe(dict["nav.home"]);
  expect(doc.querySelector("button")?.getAttribute("popovertarget")).toBe(
    doc.querySelector("[popover]")?.id,
  );
  const menus = doc.querySelectorAll("nav");
  expect(menus).toHaveLength(2);
  for (const nav of menus) {
    const links = [...nav.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(links).toEqual([
      localePath(lang, "/about/"),
      localePath(lang, "/projects/"),
      `${localePath(lang)}#contact`,
      localePath(other, path),
      loadProfile().cv,
    ]);
    expect(nav.querySelector("[aria-current]")?.tagName).toBe("SPAN");
    expect(nav.querySelector("[aria-current]")?.textContent).toBe(lang.toUpperCase());
    expect(nav.querySelector("a[download]")?.textContent).toBe(dict["cta.cv"]);
  }
});
```

## Red

Run `npm test -- tests/frame-header.test.tsx`. On a fresh implementation, the new component imports fail. On the deviation retry with the five task files already present and `vitest.config.mts` unchanged, both locale tests fail because `next/link` strips trailing slashes from `/en/about/`, `/en/projects/`, `/en/#contact`, and `/th/projects/maemorkratai-tarot/` when `process.env.__NEXT_TRAILING_SLASH` is unset.

## Implementation


`vitest.config.mts`

Update the existing `vitest.config.mts` by adding `env: { __NEXT_TRAILING_SLASH: "true" },` inside `test`, preserving task 01's `exclude` rule and all other keys:

```ts
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    env: { __NEXT_TRAILING_SLASH: "true" },
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, "tests/build/**"],
  },
});
```

On the deviation retry, confirm the four component files below and `tests/frame-header.test.tsx` already match this task verbatim. On a fresh implementation, create all four files below.


`src/components/SkipLink.tsx`

```tsx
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
```


`src/components/LanguageSwitch.tsx`

```tsx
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
```


`src/components/MobileMenu.tsx`

```tsx
"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    function close() {
      if (panel?.matches(":popover-open")) panel.hidePopover();
    }
    function onResize() {
      if (desktop.matches) close();
    }
    function onClick(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a[href]")) close();
    }
    onResize();
    desktop.addEventListener("change", onResize);
    panel.addEventListener("click", onClick);
    return () => {
      desktop.removeEventListener("change", onResize);
      panel.removeEventListener("click", onClick);
    };
  }, []);
  return (
    <>
      <button
        type="button"
        popoverTarget="mobile-navigation"
        className="flex min-h-11 items-center gap-2 rounded border border-line-strong px-3 md:hidden"
      >
        <span aria-hidden="true">☰</span>
        {label}
      </button>
      <div
        id="mobile-navigation"
        ref={ref}
        popover="auto"
        className="fixed inset-auto top-16 right-4 rounded border border-line-strong bg-surface p-5 text-text md:hidden"
      >
        {children}
      </div>
    </>
  );
}
```


`src/components/Header.tsx`

```tsx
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
```

## Green

Repeat `npm test -- tests/frame-header.test.tsx`. Both locales pass. All link destinations are generated from the finite set of validated pages. No client entry imports the content loader or i18n module at runtime.

Run `npx biome check --write vitest.config.mts src/components/SkipLink.tsx src/components/LanguageSwitch.tsx src/components/MobileMenu.tsx src/components/Header.tsx tests/frame-header.test.tsx`, then `npm test`, `npm run check`, and `git diff --check`. Expect all commands to exit 0. Keep formatting and import ordering from the installed Biome version.
