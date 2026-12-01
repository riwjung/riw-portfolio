import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

function readJson(path: string) {
  return JSON.parse(readFileSync(path, "utf8"));
}

it("ships the layout profile, one project and the two signed-off dictionaries", () => {
  expect(readJson("content/profile.json")).toEqual({
    name: "Sawettachat Suthum",
    nickname: "Riw",
    cv: "/cv/Sawettachat_Suthum_CV.pdf",
    contacts: {
      email: "sawettachatsuthum@gmail.com",
      linkedin: "https://www.linkedin.com/in/sawettachat-suthum-0685a8453/",
      github: "https://github.com/riwjung",
      line: "ddriwdd",
      phone: "088-267-6788",
    },
  });
  expect(readdirSync("content/projects").sort()).toEqual(["maemorkratai-tarot.json"]);
  const project = readJson("content/projects/maemorkratai-tarot.json");
  expect(project).not.toHaveProperty("period");
  expect(project.links).toHaveLength(1);
  expect(project.title).toEqual({ en: "MaeMorKratai Center", th: "แม่หมอกระต่าย" });
  const en = readJson("content/dictionaries/en.json");
  const th = readJson("content/dictionaries/th.json");
  const enKeys = Object.keys(en);
  const thKeys = Object.keys(th);
  const missingFromThai = enKeys.filter((key) => !thKeys.includes(key));
  const missingFromEnglish = thKeys.filter((key) => !enKeys.includes(key));
  expect(missingFromThai, "keys missing from Thai").toEqual([]);
  expect(missingFromEnglish, "keys missing from English").toEqual([]);
  expect(enKeys).toHaveLength(23);
  expect(th["nav.skip"]).toBe("ข้ามไปที่เนื้อหา");
});
