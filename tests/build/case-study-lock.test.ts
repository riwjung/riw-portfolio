import { describe, expect, it } from "vitest";
import { CASE_STUDIES_LOCKED } from "@/lib/case-studies";
import { loadProjects } from "@/lib/content";
import { LOCALES } from "@/lib/i18n";
import { listOutFiles, readOutText } from "../helpers/build-output";

const files = listOutFiles();
const pages = LOCALES.flatMap((lang) => loadProjects().map(({ slug }) => ({ lang, slug })));

// Section headings of the full case study that a locked page must not render.
const lockedHeadings = [
  "diagram-title",
  "application-title",
  "videos-title",
  "problem-title",
  "features-title",
  "tech-title",
];

describe.skipIf(!CASE_STUDIES_LOCKED)("locked case studies", () => {
  it.each(pages)("/$lang/projects/$slug/ ships no screenshot, diagram or video", ({
    lang,
    slug,
  }) => {
    const prefix = `${lang}/projects/${slug}/`;
    const exported = files.filter((file) => file.startsWith(prefix));
    expect(exported).toContain(`${prefix}index.html`);
    for (const file of exported) {
      const text = readOutText(file);
      expect(text, file).not.toContain("/images/projects/");
      expect(text, file).not.toContain("/images/diagrams/");
      expect(text, file).not.toContain("/videos/projects/");
    }
  });

  it.each(pages)("/$lang/projects/$slug/ shows the contact prompt instead of the details", ({
    lang,
    slug,
  }) => {
    const html = readOutText(`${lang}/projects/${slug}/index.html`);
    expect(html).toContain('id="locked-title"');
    for (const id of lockedHeadings) expect(html, id).not.toContain(`id="${id}"`);
  });
});
