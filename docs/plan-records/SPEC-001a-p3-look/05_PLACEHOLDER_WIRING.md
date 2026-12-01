---
model: sonnet
effort: medium
reason: Exact temporary layout plus a complete read-only export inspection.
---

# Task 05: Compile fonts in the placeholder layout

Read `00_OVERVIEW.md`. Tasks 01 through 04 must pass. p4 will delete this layout and consume the same font symbol in its locale layout. Do not apply this task after p4 starts.

## Harness

No permanent build harness. p4 owns that configuration. Use the existing build and the read-only inspection below. If `.env.local` is absent, copy `.env.example` to `.env.local` before building; do not overwrite an existing file or commit it.

## Tests and red

Run `npm run build`, then run the inspection script below before changing the layout. It fails because no font calls have been compiled and no local woff2 files are emitted. This is the integration check for the otherwise mocked font loader; it is deliberately not a unit test importing a layout that p4 deletes.

## Implementation

Replace `src/app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { fontVariableClassNames } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Riw Portfolio",
  description: "Portfolio of Sawettachat Suthum (Riw), Senior Programmer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariableClassNames}>
      <body>{children}</body>
    </html>
  );
}
```

## Green

Run `npx biome check --write src/app/layout.tsx`, `npm run check`, `npm test`, and `npm run build`. Then run this complete PowerShell command from the repo root:

```powershell
@'
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

const output = files("out");
const fonts = output.filter((path) => path.endsWith(".woff2"));
assert.equal(fonts.length, 13, "all committed font files must be emitted");
assert(fonts.every((path) => path.replaceAll("\\", "/").startsWith("out/_next/")));
for (const path of fonts) {
  assert.equal(readFileSync(path).subarray(0, 4).toString("latin1"), "wOF2");
}
const html = readFileSync("out/index.html", "utf8");
assert.match(html, /<html[^>]+class="[^"]+"/);
assert.match(html, /icon\.svg/);
assert(!output.some((path) => path.endsWith("favicon.ico")));
const css = output.filter((path) => path.endsWith(".css"))
  .map((path) => readFileSync(path, "utf8")).join("\n").toLowerCase();
for (const name of ["bg", "surface", "panel", "line", "line-strong", "text", "muted", "orange", "orange-text", "on-orange", "indigo", "band"]) {
  assert(css.includes(`--color-${name}:`), `missing colour token ${name}`);
}
const commentPattern = new RegExp("/" + "\\*[\\s\\S]*?\\*" + "/", "g");
const remotePattern = new RegExp("https?:" + "/".repeat(2));
assert(!remotePattern.test(css.replace(commentPattern, "")), "no remote font request");
console.log("p3 export verified: 13 local woff2 files, Theme B tokens and site icon");
'@ | node --input-type=module
```

Expected: exit 0 and `p3 export verified: 13 local woff2 files, Theme B tokens and site icon`. A missing font, wrong local path, CSS compilation failure or remote request is a plan defect. Record the error; do not silently omit a font or substitute a system font.

## Done when

The only source change is the temporary layout import and class. Preserve all earlier work. Record the actual test and build outcomes; do not claim final site acceptance yet.
