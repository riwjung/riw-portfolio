---
model: sonnet
effort: medium
reason: Replace the two placeholder routes atomically and verify the resulting static site and browser behavior.
---

# Locale routes and browser integration

Read `00_OVERVIEW.md` first.

## Harness

Use p2's content and metadata helpers, p3 fonts and stylesheet, task 01's export configuration, and Playwright with production headers. In PowerShell, if the untracked local configuration is absent run `if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }`. Read the installed App Router guides for layout, generateStaticParams, generateMetadata, notFound, Link and usePathname. Route params are promises. The locale layout owns the document and returns the supported locales. The project segment returns the list of slugs for each generated parent.

## Tests


`tests/build/frame-routes.test.ts`

```ts
import { expect, it } from "vitest";
import { loadProfile, loadProjects } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { listOutFiles, readOutText } from "../helpers/build-output";

it("exports precisely the supported locale routes with localized headings and links", () => {
  const files = listOutFiles();
  const localeRoots = files
    .filter((file) => /^[^/]+\/index\.html$/.test(file))
    .map((file) => file.split("/")[0])
    .filter((dir) => !["404", "500", "_not-found", "_global-error"].includes(dir));
  expect(localeRoots.sort()).toEqual(["en", "th"]);
  const profile = loadProfile();
  const projects = loadProjects();
  expect(projects.map((project) => project.slug)).toContain("maemorkratai-tarot");
  for (const lang of ["en", "th"] as const) {
    const dict = getDictionary(lang);
    const headings = new Map([
      ["", profile.name],
      ["about/", dict["page.about"]],
      ["projects/", dict["page.projects"]],
      ...projects.map((project): [string, string] => [
        `projects/${project.slug}/`,
        project.title[lang],
      ]),
    ]);
    const expected = [...headings.keys()].map((path) => `${lang}/${path}index.html`).sort();
    expect(
      files.filter((file) => file.startsWith(`${lang}/`) && file.endsWith("/index.html")),
    ).toEqual(expected);
    for (const [path, heading] of headings) {
      const html = readOutText(`${lang}/${path}index.html`);
      const doc = new DOMParser().parseFromString(html, "text/html");
      expect(doc.documentElement.lang).toBe(lang);
      expect([...doc.querySelectorAll("main h1")].map((el) => el.textContent)).toEqual([heading]);
      expect(doc.querySelector("footer")?.textContent).toContain(
        `© ${new Date().getUTCFullYear()} ${profile.name}`,
      );
      if (path === "")
        expect(doc.querySelector("main #contact h2")?.textContent).toBe(dict["nav.contact"]);
      for (const link of doc.querySelectorAll("[href]")) {
        const href = link.getAttribute("href") ?? "";
        if (!href.startsWith("/") || href.startsWith("//")) continue;
        const [pathname] = href.split(/[?#]/);
        if (/\/[^/]+\.[^/]+$/.test(pathname)) continue;
        expect(pathname, href).toMatch(/\/$/);
      }
    }
  }
});
```


`e2e/smoke.spec.ts`

```ts
import { expect, test } from "@playwright/test";

test("home page renders under the production headers without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const response = await page.goto("/en/");
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
  await expect(page.getByRole("heading", { level: 1, name: "Sawettachat Suthum" })).toBeVisible();
  await expect(page.locator('footer a[href^="mailto:"]')).toBeVisible();
  expect(errors).toEqual([]);
});
```


`e2e/frame-navigation.spec.ts`

```ts
import { expect, test } from "@playwright/test";

test("language switch stays on the project and marks the new locale", async ({ page }) => {
  await page.goto("/en/projects/maemorkratai-tarot/");
  await page.getByRole("link", { name: "TH", exact: true }).click();
  await expect(page).toHaveURL(/\/th\/projects\/maemorkratai-tarot\/$/);
  await expect(page.locator('nav:visible [aria-current="true"]')).toHaveText("TH");
  await expect(page.getByRole("link", { name: "TH", exact: true })).toHaveCount(0);
});

for (const lang of ["en", "th"]) {
  for (const path of ["", "about/", "projects/", "projects/maemorkratai-tarot/"]) {
    const url = `/${lang}/${path}`;
    test(`first Tab and Enter reach main at ${url}`, async ({ page }) => {
      await page.goto(url);
      await page.keyboard.press("Tab");
      const skip = page.locator('a[href="#main"]');
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
    });
  }
}

test("CV button downloads the served PDF", async ({ page, request }) => {
  await page.goto("/en/");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download CV" }).click();
  const download = await downloadEvent;
  expect(await download.failure()).toBeNull();
  expect(new URL(download.url()).pathname).toBe("/cv/Sawettachat_Suthum_CV.pdf");
  const response = await request.get(download.url());
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

for (const path of ["/fr/", "/en/projects/missing-project/"]) {
  test(`unexported route returns 404 for ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}
```


`e2e/frame-menu.spec.ts`

```ts
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("native keyboard menu closes on Escape, link activation and desktop resize", async ({
  page,
}) => {
  await page.goto("/en/");
  await expect(page.locator('footer a[href^="tel:"]')).toBeVisible();
  const button = page.getByRole("button", { name: "Menu" });
  const panel = page.locator("#mobile-navigation");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  for (const name of ["About", "Projects", "Contact", "TH", "Download CV"]) {
    await expect(panel.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(panel.locator("[aria-current]")).toHaveText("EN");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await page.setViewportSize({ width: 768, height: 844 });
  await expect(panel).toBeHidden();
  await expect(page.locator("#mobile-navigation:popover-open")).toHaveCount(0);
  await page.setViewportSize({ width: 1024, height: 844 });
  await expect(button).toBeHidden();
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(panel).toBeHidden();
  await button.click();
  await panel.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/#contact$/);
  await expect(panel).toBeHidden();
  await button.click();
  await panel.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  await expect(panel).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("opens and closes the menu and leaves the public contacts available", async ({ page }) => {
    await page.goto("/en/projects/maemorkratai-tarot/");
    const button = page.getByRole("button", { name: "Menu" });
    const panel = page.locator("#mobile-navigation");
    await button.focus();
    await page.keyboard.press("Space");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: "TH", exact: true })).toHaveAttribute(
      "href",
      "/th/projects/maemorkratai-tarot/",
    );
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await page.setViewportSize({ width: 1024, height: 844 });
    await expect(panel).toBeHidden();
    await expect(page.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.locator("noscript > span").filter({ hasText: "Turn on JavaScript to see this." }),
    ).toHaveCount(2);
    await expect(
      footer
        .locator("noscript > span")
        .filter({ hasText: "Turn on JavaScript to see this." })
        .first(),
    ).toBeVisible();
    await expect(footer.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
    for (const label of ["LinkedIn", "GitHub"]) {
      await expect(footer.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(footer.getByText("ddriwdd")).toBeVisible();
  });
});

test("builds working contact targets with JavaScript enabled", async ({ page }) => {
  await page.goto("/th/about/");
  const footer = page.getByRole("contentinfo");
  const email = ["sawettachatsuthum", "gmail.com"].join("@");
  await expect(footer.getByRole("link", { name: email })).toHaveAttribute(
    "href",
    `mailto:${email}`,
  );
  await expect(footer.getByRole("link", { name: "088-267-6788" })).toHaveAttribute(
    "href",
    "tel:+66882676788",
  );
});
```

## Red

After adding only the tests above, run `npm run build`, `npm run test:build -- tests/build/frame-routes.test.ts`, then `npx playwright test e2e/frame-menu.spec.ts e2e/frame-navigation.spec.ts e2e/smoke.spec.ts`. The build still serves the placeholder. The export test lacks en and th roots. The browser cannot find the localized headings, menu or CV link. Record those failures before replacing the routes.

## Implementation

Delete exactly `src/app/layout.tsx`, `src/app/page.tsx` and `tests/home.test.tsx` in their entirety, including p3's temporary font wiring. Keep p3's stylesheet, icon and fonts. The directory `[lang]` and its nested `[slug]` use literal square brackets.


`src/lib/route-locale.ts`

```ts
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";

export type LocalePageProps = { params: Promise<{ lang: string }> };

export function readLocale(value: string): Locale {
  if (!isLocale(value)) notFound();
  return value;
}
```


`src/app/[lang]/layout.tsx`

```tsx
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
```


`src/app/[lang]/page.tsx`

```tsx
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
```


`src/app/[lang]/about/page.tsx`

```tsx
import { getDictionary } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  return buildPageMetadata({ lang, path: "/about/", title: getDictionary(lang)["page.about"] });
}

export default async function About({ params }: LocalePageProps) {
  const dict = getDictionary(readLocale((await params).lang));
  return <h1 className="font-display text-4xl font-bold">{dict["page.about"]}</h1>;
}
```


`src/app/[lang]/projects/page.tsx`

```tsx
import { getDictionary } from "@/lib/i18n";
import { type LocalePageProps, readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocalePageProps) {
  const lang = readLocale((await params).lang);
  return buildPageMetadata({
    lang,
    path: "/projects/",
    title: getDictionary(lang)["page.projects"],
  });
}

export default async function Projects({ params }: LocalePageProps) {
  const dict = getDictionary(readLocale((await params).lang));
  return <h1 className="font-display text-4xl font-bold">{dict["page.projects"]}</h1>;
}
```


`src/app/[lang]/projects/[slug]/page.tsx`

```tsx
import { notFound } from "next/navigation";
import { loadProject, loadProjects } from "@/lib/content";
import { readLocale } from "@/lib/route-locale";
import { buildPageMetadata } from "@/lib/seo";

type ProjectProps = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return loadProjects().map(({ slug }) => ({ slug }));
}

async function projectPageData({ params }: ProjectProps) {
  const { lang: raw, slug } = await params;
  const lang = readLocale(raw);
  const project = loadProject(slug);
  if (!project) notFound();
  return { lang, path: `/projects/${slug}/`, title: project.title[lang] };
}

export async function generateMetadata(props: ProjectProps) {
  return buildPageMetadata(await projectPageData(props));
}

export default async function ProjectPage(props: ProjectProps) {
  const { title } = await projectPageData(props);
  return <h1 className="font-display text-4xl font-bold">{title}</h1>;
}
```

## Green

Run `npm run build`, `npm run test:build`, `npm test` and `npx playwright test`. Expect both locale families in the export, two localized page sets, passing unit and browser checks, and the site unavailable for unknown locales and slugs. The separate root page and styled bilingual global 404 arrive in p5. Do not implement either in this task.


Run `npx biome check --write` with the paths of this task's new and modified TypeScript files, then `npm run check`. Expect both to exit 0. Keep formatting and import ordering from the installed Biome version.
