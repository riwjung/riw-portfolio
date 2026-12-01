import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("runs the CSP step after a successful Next build and uses that build for local E2E", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8")) as {
    scripts: Record<string, string>;
  };
  expect(scripts.build).toBe("next build && node scripts/add-csp-hashes.ts");
  expect(scripts["e2e:local"]).toBe("npm run build && playwright test");
});
