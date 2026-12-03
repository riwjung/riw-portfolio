import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadSkills } from "@/lib/content";
import { getSkillIconPath } from "@/lib/skills-icons";

describe("skill app icons", () => {
  it("maps every skill in content/skills.json to a valid local SVG file", () => {
    const groups = loadSkills();
    const items = groups.flatMap((group) => group.items);
    expect(items.length).toBeGreaterThan(0);

    for (const item of items) {
      const publicPath = getSkillIconPath(item);
      expect(publicPath).toMatch(/^\/icons\/skills\/[a-z0-9-]+\.svg$/);
      const diskPath = join("public", publicPath.slice(1));
      expect(existsSync(diskPath), `missing icon file for ${item}`).toBe(true);
      const svg = readFileSync(diskPath, "utf8");
      const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
      expect(doc.querySelector("parsererror"), publicPath).toBeNull();
      expect(doc.querySelector("script, image, foreignObject"), publicPath).toBeNull();
    }
  });
});
