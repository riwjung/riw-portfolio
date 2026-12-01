---
model: haiku
effort: low
reason: Exact SVG, deletion and a complete small regression test.
---

# Task 04: Site icon

Read `00_OVERVIEW.md`. Owns R43. Next.js recognizes `src/app/icon.svg` without a manually authored metadata icon URL.

## Harness

None. Use the existing Vitest runner.

## Tests

Create `tests/site-icon.test.ts`:

```ts
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("site icon", () => {
  it("removes the scaffold favicon", () => {
    expect(existsSync("src/app/favicon.ico")).toBe(false);
  });

  it("uses only the two approved colours in a square and dot", () => {
    const text = readFileSync("src/app/icon.svg", "utf8");
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    expect(doc.querySelector("parsererror")).toBeNull();
    expect(doc.documentElement.getAttribute("viewBox")).toBe("0 0 32 32");
    expect(doc.querySelector("rect")?.getAttribute("fill")).toBe("#141B4D");
    expect(doc.querySelector("circle")?.getAttribute("fill")).toBe("#FF7A2F");
    expect([...new Set(text.match(/#[0-9a-f]{6}/gi))].sort()).toEqual(["#141B4D", "#FF7A2F"]);
    expect(doc.querySelector("script, image, foreignObject")).toBeNull();
  });
});
```

## Red

Run `npx vitest run tests/site-icon.test.ts`. The existing favicon causes the first test to fail; the missing SVG causes the second to fail.

## Implementation

Delete only `src/app/favicon.ico`. Create `src/app/icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#141B4D" />
  <circle cx="16" cy="16" r="8" fill="#FF7A2F" />
</svg>
```

The XML namespace URI is explicitly permitted by the guard. Do not introduce a second favicon file or a manually maintained icon route.

## Green

Run `npx biome check --write tests/site-icon.test.ts`, `npx vitest run tests/site-icon.test.ts`, `npm run check` and `npm test`. Both icon tests and the existing checks pass. p5 checks the generated page links and exported icon bytes.
