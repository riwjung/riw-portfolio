import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import en from "../content/dictionaries/en.json";
import th from "../content/dictionaries/th.json";
import education from "../content/education.json";
import profile from "../content/profile.json";
import project from "../content/projects/maemorkratai-tarot.json";
import {
  ContentError,
  loadDictionary,
  loadEducation,
  loadProfile,
  loadProject,
  loadProjects,
} from "../src/lib/content";
import { getDictionary } from "../src/lib/i18n";
import { createContentFixture } from "./helpers/content-fixture";

let fixture: ReturnType<typeof createContentFixture>;
beforeEach(() => {
  fixture = createContentFixture();
});
afterEach(() => {
  fixture.cleanup();
});
const projectFile = "projects/maemorkratai-tarot.json";

it.each([
  ["title.th", { title: { ...project.title, th: "" } }],
  ["extra", { extra: 1 }],
  ["period", { period: "2026-13" }],
  ["period", { period: "2026-05/2026-01" }],
  ["period", { period: "2026-05/now" }],
  [
    "links.0.url",
    {
      links: [
        { label: project.links[0].label, url: project.links[0].url.replace("https:", "http:") },
      ],
    },
  ],
  ["slug", { slug: "different" }],
] as const)("names the file and offending field %s", (field, patch) => {
  fixture.write(projectFile, { ...project, ...patch });
  const load = () => loadProjects(fixture.opts);
  expect(load).toThrow(ContentError);
  expect(load).toThrow(`maemorkratai-tarot.json: ${field}:`);
});
it.each([
  "2026-05",
  "2026-01/2026-05",
  "2026-05/present",
  undefined,
])("accepts period %s", (period) => {
  fixture.write(projectFile, { ...project, period });
  expect(loadProject(project.slug, fixture.opts)?.slug).toBe(project.slug);
});
it("orders by order then slug and returns undefined for missing projects", () => {
  const shipped = loadProjects().map(({ slug }) => slug);
  fixture.write("projects/b.json", { ...project, slug: "b", order: -1 });
  fixture.write("projects/a.json", { ...project, slug: "a", order: -1 });
  fixture.write("projects/zz.json", { ...project, slug: "zz", order: -2 });
  expect(loadProjects(fixture.opts).map(({ slug }) => slug)).toEqual(["zz", "a", "b", ...shipped]);
  expect(loadProject("../profile", fixture.opts)).toBeUndefined();
});
it("rejects a repeated slug", () => {
  fixture.write("projects/z.json", project);
  expect(() => loadProjects(fixture.opts)).toThrow("z.json: slug: duplicate slug");
});
it("rejects malformed JSON with a file-level error", () => {
  writeFileSync(join(fixture.opts.contentDir, projectFile), "{");
  expect(() => loadProjects(fixture.opts)).toThrow("maemorkratai-tarot.json: $: invalid JSON");
});
it.each([
  "/cv/missing.pdf",
  "/../content/profile.json",
  "/%2e%2e/content/profile.json",
  "/cv",
])("rejects unavailable CV %s", (cv) => {
  fixture.write("profile.json", { ...profile, cv });
  expect(() => loadProfile(fixture.opts)).toThrow("profile.json: profile.cv:");
});
it("rejects unavailable education logos", () => {
  fixture.write("education.json", [
    {
      ...education[0],
      logo: { ...education[0].logo, src: "/images/education/missing.png" },
    },
  ]);
  expect(() => loadEducation(fixture.opts)).toThrow("education.json: education.0.logo.src:");
});
it("rejects a key missing from Thai and an unexpected English key", () => {
  const { "nav.menu": removed, ...missing } = th;
  expect(removed).toBe("เมนู");
  fixture.write("dictionaries/th.json", missing);
  expect(() => loadDictionary("th", fixture.opts)).toThrow("th.json: nav.menu:");
  fixture.write("dictionaries/en.json", { ...en, unwanted: "x" });
  expect(() => loadDictionary("en", fixture.opts)).toThrow("en.json: unwanted:");
});
it("loads the shipped data through the same API", () => {
  expect(loadProfile()).toEqual(profile);
  expect(loadEducation()).toEqual(education);
  expect(loadProjects()).toContainEqual(project);
  expect(loadProjects()).toHaveLength(readdirSync("content/projects").length);
  expect(getDictionary("th")).toEqual(th);
  expect(getDictionary("en")).toEqual(en);
});
