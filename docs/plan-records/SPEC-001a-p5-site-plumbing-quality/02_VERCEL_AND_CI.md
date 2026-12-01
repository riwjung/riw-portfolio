---
model: sonnet
effort: medium
reason: Exact configuration insertions and regression tests, retaining header bytes and CI job names.
---

# Task 02: Hosting redirect and CI environment

Read `00_OVERVIEW.md`. No cloud operation is part of this task.

## Harness

Use existing Vitest. Keep `tests/vercel-config.test.ts` and `tests/serve-config.test.ts` unchanged.

## Tests

Create `tests/site-plumbing-config.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("static site plumbing config", () => {
  it("redirects root permanently and normalizes trailing slashes", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8"));
    expect(config.trailingSlash).toBe(true);
    expect(config.redirects).toEqual([{ source: "/", destination: "/en/", permanent: true }]);
    expect(config.headers).toHaveLength(1);
    expect(config.headers[0].source).toBe("/(.*)");
    expect(config.headers[0].headers).toHaveLength(5);
  });

  it("gives both CI jobs the canonical origin and checks exports after building", () => {
    const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
    expect(workflow).toMatch(
      /^env:\r?\n  NEXT_PUBLIC_SITE_URL: https:\/\/riw-portfolio\.vercel\.app\r?\n/m,
    );
    expect(workflow).toContain("  check-and-test:");
    expect(workflow).toContain("  e2e:");
    const checkJob = workflow.split("  check-and-test:")[1]?.split("  e2e:")[0] ?? "";
    expect(checkJob).toMatch(/- run: npm run build\r?\n      - run: npm run test:build/);
    expect(workflow).toContain("permissions:\n  contents: read");
    expect(workflow).toContain("persist-credentials: false");
  });
});
```

## Red

Run `npx vitest run tests/site-plumbing-config.test.ts`. Both cases fail on missing redirect/trailingSlash/env/export step.

## Implementation

In `vercel.json`, immediately after the `$schema` property and before `headers`, insert exactly:

```json
  "trailingSlash": true,
  "redirects": [{ "source": "/", "destination": "/en/", "permanent": true }],
```

This is an insertion into the existing object, not a standalone JSON file. Do not reformat or rewrite the existing `headers` block.

In `.github/workflows/ci.yml`, insert these two lines immediately before `jobs:`:

```yaml
env:
  NEXT_PUBLIC_SITE_URL: https://riw-portfolio.vercel.app
```

Inside `check-and-test`, insert `      - run: npm run test:build` immediately after `      - run: npm run build`. Keep the job names, permissions, concurrency, pinned action versions and e2e job unchanged. Both jobs inherit the top-level environment.

## Green

Run `npx biome check --write tests/site-plumbing-config.test.ts`, `npm run check`, `npm test`, `npm run build`, and `npm run test:build`. Review `git diff -- vercel.json`: the only additions are the two new top-level keys. The existing five security headers are byte-identical. A local serve run still uses only the headers; live 308 behavior is verified after an owner-authorized Vercel deployment.
