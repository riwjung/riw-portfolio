import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Family = {
  dir: string;
  packageName: string;
  licenceHeader: string;
  files: readonly string[];
};

const FONT_ROOT = "fonts";
const PACKAGE_VERSION = "5.3.0";
const OFL_HEADER = "SIL OPEN FONT LICENSE Version 1.1";
const MAX_TOTAL_BYTES = 200_000;

const FAMILIES: readonly Family[] = [
  {
    dir: "bai-jamjuree",
    packageName: "@fontsource/bai-jamjuree",
    licenceHeader: "Bai Jamjuree",
    files: [
      "bai-jamjuree-latin-500-normal.woff2",
      "bai-jamjuree-latin-600-normal.woff2",
      "bai-jamjuree-latin-700-normal.woff2",
      "bai-jamjuree-thai-500-normal.woff2",
      "bai-jamjuree-thai-600-normal.woff2",
      "bai-jamjuree-thai-700-normal.woff2",
    ],
  },
  {
    dir: "ibm-plex-sans-thai",
    packageName: "@fontsource/ibm-plex-sans-thai",
    licenceHeader: "IBM Corp.",
    files: [
      "ibm-plex-sans-thai-latin-400-normal.woff2",
      "ibm-plex-sans-thai-latin-500-normal.woff2",
      "ibm-plex-sans-thai-latin-600-normal.woff2",
      "ibm-plex-sans-thai-thai-400-normal.woff2",
      "ibm-plex-sans-thai-thai-500-normal.woff2",
      "ibm-plex-sans-thai-thai-600-normal.woff2",
    ],
  },
  {
    dir: "ibm-plex-mono",
    packageName: "@fontsource/ibm-plex-mono",
    licenceHeader: "IBM Corp.",
    files: ["ibm-plex-mono-latin-500-normal.woff2"],
  },
];

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function sourceRows(sourceMd: string): Map<string, string> {
  const rows = new Map<string, string>();
  for (const match of sourceMd.matchAll(/^\| `([^`]+)` \| `([0-9a-f]{64})` \|$/gm)) {
    const [, name, hash] = match;
    if (name !== undefined && hash !== undefined) {
      rows.set(name, hash);
    }
  }
  return rows;
}

describe.each(FAMILIES)("fonts/$dir", (family) => {
  const folder = join(FONT_ROOT, family.dir);

  it("holds exactly the expected files", () => {
    expect(existsSync(folder)).toBe(true);
    const actual = readdirSync(folder).sort();
    const expected = [...family.files, "OFL.txt", "SOURCE.md"].sort();
    expect(actual).toEqual(expected);
  });

  it("ships only Latin and Thai woff2 files (Thai only where the family has Thai glyphs)", () => {
    for (const name of family.files) {
      expect(name).toMatch(/-(latin|thai)-\d{3}-normal\.woff2$/);
      if (family.dir === "ibm-plex-mono") {
        expect(name).not.toContain("-thai-");
      }
    }
  });

  it("stores real woff2 data", () => {
    for (const name of family.files) {
      const bytes = readFileSync(join(folder, name));
      expect(bytes.subarray(0, 4).toString("latin1")).toBe("wOF2");
      expect(bytes.length).toBeGreaterThan(5_000);
    }
  });

  it("keeps the licence text next to the files", () => {
    const text = readFileSync(join(folder, "OFL.txt"), "utf8");
    expect(text).toContain(OFL_HEADER);
    expect(text).toContain(family.licenceHeader);
  });

  it("records the package, the version and a SHA-256 per file in SOURCE.md", () => {
    const sourceMd = readFileSync(join(folder, "SOURCE.md"), "utf8");
    expect(sourceMd).toContain(`\`${family.packageName}\``);
    expect(sourceMd).toContain(`\`${PACKAGE_VERSION}\``);
    const rows = sourceRows(sourceMd);
    expect([...rows.keys()].sort()).toEqual([...family.files, "OFL.txt"].sort());
    for (const [name, hash] of rows) {
      expect(sha256(join(folder, name)), name).toBe(hash);
    }
  });
});

describe("font payload", () => {
  it("stays under the size budget", () => {
    let total = 0;
    for (const family of FAMILIES) {
      for (const name of family.files) {
        total += statSync(join(FONT_ROOT, family.dir, name)).size;
      }
    }
    expect(total).toBeLessThan(MAX_TOTAL_BYTES);
  });

  it("has no other folder or loose file under fonts/", () => {
    expect(readdirSync(FONT_ROOT).sort()).toEqual(FAMILIES.map((family) => family.dir).sort());
  });
});
