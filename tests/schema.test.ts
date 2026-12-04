import { expect, it } from "vitest";
import en from "../content/dictionaries/en.json";
import profile from "../content/profile.json";
import project from "../content/projects/maemorkratai-tarot.json";
import {
  dictionarySchema,
  localizedStringSchema,
  profileSchema,
  projectSchema,
} from "../src/lib/schema";

it("requires exactly two non-empty translations", () => {
  expect(localizedStringSchema.safeParse({ en: "Title", th: "  " }).success).toBe(false);
  expect(localizedStringSchema.safeParse({ ...project.title, fr: "test" }).success).toBe(false);
});
it("accepts the shipped profile and rejects unknown profile and contact fields", () => {
  expect(profileSchema.parse(profile)).toEqual(profile);
  expect(profileSchema.safeParse({ ...profile, extra: project.title }).success).toBe(false);
  expect(profileSchema.safeParse({ ...profile, about: [] }).success).toBe(false);
  expect(
    profileSchema.safeParse({ ...profile, contacts: { ...profile.contacts, extra: "x" } }).success,
  ).toBe(false);
});
it("rejects unknown dictionary entries and blank labels", () => {
  expect(dictionarySchema.parse(en)).toEqual(en);
  expect(dictionarySchema.safeParse({ ...en, extra: "x" }).success).toBe(false);
  expect(dictionarySchema.safeParse({ ...en, "nav.home": " " }).success).toBe(false);
});
it("validates nested project fields", () => {
  expect(projectSchema.parse(project)).toEqual(project);
  expect(
    projectSchema.safeParse({ ...project, impact: { ...project.impact, extra: 1 } }).success,
  ).toBe(false);
  expect(projectSchema.safeParse({ ...project, slug: "Bad_slug" }).success).toBe(false);
});
it("accepts an optional localized diagram title", () => {
  const diagramTitle = { en: "System Architecture", th: "สถาปัตยกรรมระบบ" };
  expect(projectSchema.parse({ ...project, diagramTitle }).diagramTitle).toEqual(diagramTitle);
  expect(
    projectSchema.safeParse({ ...project, diagramTitle: { ...diagramTitle, th: " " } }).success,
  ).toBe(false);
  expect(projectSchema.safeParse({ ...project, diagramTitle: "System Architecture" }).success).toBe(
    false,
  );
});
