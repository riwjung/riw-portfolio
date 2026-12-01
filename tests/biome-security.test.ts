import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

it("requires the explicit error level", () => {
  const config = JSON.parse(readFileSync("biome.json", "utf8"));
  expect(config.linter.rules.security?.noDangerouslySetInnerHtml).toBe("error");
});

it("rejects a component that sets HTML directly", () => {
  const directory = mkdtempSync(join(tmpdir(), "riw-biome-"));
  const fixture = join(directory, "fixture.tsx");
  try {
    writeFileSync(
      fixture,
      "export const Example = () => <div dangerouslySetInnerHTML={{ __html: 'sample' }} />;\n",
    );
    const result = spawnSync(
      process.execPath,
      [
        resolve("node_modules/@biomejs/biome/bin/biome"),
        "lint",
        "--reporter=github",
        "--colors=off",
        "--only=security/noDangerouslySetInnerHtml",
        fixture,
      ],
      { encoding: "utf8" },
    );
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toMatch(/^::error title=lint\/security\/noDangerouslySetInnerHtml,/m);
  } finally {
    rmSync(fixture, { force: true });
    rmdirSync(directory);
  }
});
