import { expect, it } from "vitest";
import { loadProfile, loadProjects } from "@/lib/content";

const projects = loadProjects();
const work = projects.filter((project) => project.kind === "work");
const stats = loadProfile().stats;

// The first two stats count all work delivered from January to September 2026, including
// work projects the site no longer lists (D30), so the listed projects stay within them.
const deliveredItems = 21;
const yearlySavingsThb = 6739610.44;

it("marks exactly six projects as home highlights", () => {
  expect(projects.filter((project) => project.highlight)).toHaveLength(6);
});

it("gives every work project a period", () => {
  expect(work.filter((project) => !project.period).map(({ slug }) => slug)).toEqual([]);
});

it("uses each contribution item once, within the delivered-projects stat", () => {
  const items = projects.flatMap((project) => project.sourceItems).sort((a, b) => a - b);
  expect(new Set(items).size).toBe(items.length);
  expect(items.filter((item) => item < 1 || item > deliveredItems)).toEqual([]);
  expect(stats[0].value).toBe(String(deliveredItems));
});

it("keeps the listed project savings within the yearly savings stat", () => {
  const total = projects.reduce(
    (sum, project) => sum + (project.impact.costSavingThbPerYear ?? 0),
    0,
  );
  expect(total).toBeLessThanOrEqual(yearlySavingsThb);
  const rounded = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumSignificantDigits: 2,
  }).format(yearlySavingsThb);
  expect(stats[1].value).toBe(`~${rounded}`);
});

it("matches the departments stat to the work project teams", () => {
  const teams = [...new Set(work.flatMap((project) => project.teams))]
    .filter((team) => team !== "Company-wide")
    .sort();
  expect(stats[2].value).toBe(String(teams.length));
  for (const team of teams) expect(stats[2].label.en).toContain(team);
});
