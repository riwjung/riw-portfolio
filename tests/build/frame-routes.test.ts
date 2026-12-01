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
      ["", `${profile.name} (${profile.nickname})`],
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
        expect(doc.querySelector("main #contact h2")?.textContent).toBe(dict["contact.title"]);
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
