import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findMetadataViolations } from "../scripts/check-public-safe";

it("serves a metadata-free CV at the contracted path", () => {
  const path = "public/cv/Sawettachat_Suthum_CV.pdf";
  const bytes = readFileSync(path);
  expect(bytes.toString("ascii", 0, 5)).toBe("%PDF-");
  expect(findMetadataViolations([{ path, bytes }])).toEqual([]);
});
