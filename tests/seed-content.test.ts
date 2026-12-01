import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

function readJson(path: string) {
  return JSON.parse(readFileSync(path, "utf8"));
}

it("ships the profile contacts, the projects and two dictionaries with identical keys", () => {
  const profile = readJson("content/profile.json");
  expect(profile.name).toBe("Sawettachat Suthum");
  expect(profile.nickname).toBe("Riw");
  expect(profile.cv).toBe("/cv/Sawettachat_Suthum_CV.pdf");
  expect(profile.photo).toBe("/images/riw-portrait.png");
  expect(profile.contacts).toEqual({
    email: "sawettachatsuthum@gmail.com",
    linkedin: "https://www.linkedin.com/in/sawettachat-suthum-0685a8453/",
    github: "https://github.com/riwjung",
    line: "ddriwdd",
    phone: "088-267-6788",
  });
  const files = readdirSync("content/projects").sort();
  expect(files).toContain("maemorkratai-tarot.json");
  const projects = files.map((file) => readJson(`content/projects/${file}`));
  expect(projects.filter((project) => project.highlight)).toHaveLength(6);
  const mmk = readJson("content/projects/maemorkratai-tarot.json");
  expect(mmk).not.toHaveProperty("period");
  expect(mmk.links).toHaveLength(1);
  expect(mmk.title).toEqual({ en: "MaeMorKratai Center", th: "แม่หมอกระต่าย" });
  const en = readJson("content/dictionaries/en.json");
  const th = readJson("content/dictionaries/th.json");
  const enKeys = Object.keys(en);
  const thKeys = Object.keys(th);
  const missingFromThai = enKeys.filter((key) => !thKeys.includes(key));
  const missingFromEnglish = thKeys.filter((key) => !enKeys.includes(key));
  expect(missingFromThai, "keys missing from Thai").toEqual([]);
  expect(missingFromEnglish, "keys missing from English").toEqual([]);
  expect(th["nav.skip"]).toBe("ข้ามไปที่เนื้อหา");
});
