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
