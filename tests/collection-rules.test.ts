import { expect, it } from "vitest";
import { loadProfile, loadProjects } from "@/lib/content";

const projects = loadProjects();
const work = projects.filter((project) => project.kind === "work");
const stats = loadProfile().stats;

it("marks exactly six projects as home highlights", () => {
  expect(projects.filter((project) => project.highlight)).toHaveLength(6);
});

it("gives every work project a period", () => {
  expect(work.filter((project) => !project.period).map(({ slug }) => slug)).toEqual([]);
});

it("uses each contribution item once and matches the delivered-projects stat", () => {
  const items = projects.flatMap((project) => project.sourceItems).sort((a, b) => a - b);
  expect(new Set(items).size).toBe(items.length);
  expect(String(items.length)).toBe(stats[0].value);
});

it("matches the savings stat to the sum of the project savings", () => {
  const total = projects.reduce(
    (sum, project) => sum + (project.impact.costSavingThbPerYear ?? 0),
    0,
  );
  expect(Math.round(total * 100) / 100).toBe(6739610.44);
  const rounded = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumSignificantDigits: 2,
  }).format(total);
  expect(stats[1].value).toBe(`~${rounded}`);
});

it("matches the departments stat to the work project teams", () => {
  const teams = [...new Set(work.flatMap((project) => project.teams))]
    .filter((team) => team !== "Company-wide")
    .sort();
  expect(stats[2].value).toBe(String(teams.length));
  for (const team of teams) expect(stats[2].label.en).toContain(team);
});
