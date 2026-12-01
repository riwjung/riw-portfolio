---
model: sonnet
effort: medium
reason: Apply and verify the complete failure-handling paths.
---

# Reject raw HTML injection

## Harness

Use the installed Biome executable. Write the synthetic TSX file in an operating-system temporary directory so it stays out of the repository. The GitHub reporter emits the lint category and severity as a single text annotation. The test captures its stdout locally.

## Tests

Create or replace `tests/biome-security.test.ts` with this exact body.

```ts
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
```

## Red

On the initial execution, `npm test -- tests/biome-security.test.ts` fails on the explicit rule level. A default recommendation may already reject the component. For the deviation retry, retain the recorded missing-rule red and the applied `biome.json` rule. Replace the current test file with the complete body above, then run the green commands.

## Implementation

In `biome.json` replace the existing `"rules": { "recommended": true },` line with these lines.

```json
    "rules": {
      "recommended": true,
      "security": { "noDangerouslySetInnerHtml": "error" }
    },
```

Keep that exact rule block on the deviation retry if it is already present.

## Green

Run `npx --no-install biome check --write biome.json tests/biome-security.test.ts`, `npm test -- tests/biome-security.test.ts` and `npm run check`. Both tests pass and the full check exits zero.
