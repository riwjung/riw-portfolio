---
model: sonnet
effort: medium
reason: Apply and verify the complete failure-handling paths.
---

# Strip and validate the approved CV

## Harness

In PowerShell, run `$env:Path = "C:\Program Files\qpdf 12.4.2\bin;" + $env:Path` if `Get-Command qpdf` does not find the installed binary. Run `qpdf --version` and confirm 12.4.2. Run `node -v` and confirm 26.x. Work from the repository root. The only input outside the repository is the specific web CV named below.

The [deviation record](../../battlegrounds/SPEC-001a-p1-public-safe-guard/05_WEB_CV/deviation.md) identifies two structural `/Title` names in the stripped CV. Complete the correction in [task 02](02_BINARY_METADATA.md) before retrying the rewrite.

## Tests

Create `tests/public-safe-cv.test.ts` on the first run. On the retry, keep the existing test with the body below.

```ts
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findMetadataViolations } from "../scripts/check-public-safe";

it("serves a metadata-free CV at the contracted path", () => {
  const path = "public/cv/Sawettachat_Suthum_CV.pdf";
  const bytes = readFileSync(path);
  expect(bytes.toString("ascii", 0, 5)).toBe("%PDF-");
  expect(findMetadataViolations([{ path, bytes }])).toEqual([]);
});
```

## Red

`npm test -- tests/public-safe-cv.test.ts` fails because the target CV is missing.

## Implementation

Save this one-off module as `$env:TEMP/strip-portfolio-web-cv.mjs`, outside the repository. Run `node "$env:TEMP/strip-portfolio-web-cv.mjs"` from the repo root. It suppresses qpdf diagnostics containing input data, checks the PDF and page count, and scans the bytes before writing the public file. A second qpdf rewrite removes any residual trailer Info reference, including a preserved modification date. The original stays in place.

```js
import { execFileSync } from "node:child_process";
import { constants, copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { findMetadataViolations } = await import(pathToFileURL(resolve("scripts/check-public-safe.ts")).href);
const tempRoot = realpathSync(tmpdir());
const cwd = realpathSync(mkdtempSync(join(tempRoot, "web-cv-")));
const draft = join(cwd, "stripped.pdf");
const patch = join(cwd, "trailer.json");
const clean = join(cwd, "clean.pdf");
const src = resolve("../Resume/Sawettachat_Resume_web.pdf");
const dest = "public/cv/Sawettachat_Suthum_CV.pdf";
function qpdf(args) {
  try {
    return execFileSync("qpdf", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch {
    throw Error("qpdf validation or rewrite failed");
  }
}
try {
  qpdf(["--remove-info", "--remove-metadata", src, draft]);
  const listing = JSON.parse(qpdf(["--json=2", "--json-key=qpdf", "--json-object=trailer", draft]));
  const trailer = listing.qpdf[1].trailer.value;
  delete trailer["/Info"];
  writeFileSync(patch, JSON.stringify({ qpdf: listing.qpdf }), { mode: 0o600 });
  qpdf([draft, "--update-from-json=" + patch, clean]);
  qpdf(["--check", clean]);
  if (qpdf(["--show-npages", src]).trim() !== qpdf(["--show-npages", clean]).trim()) {
    throw Error("CV page count changed");
  }
  if (findMetadataViolations([{ path: dest, bytes: readFileSync(clean) }]).length) {
    throw Error("CV metadata check failed");
  }
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(clean, dest, constants.COPYFILE_EXCL);
} finally {
  const scratch = realpathSync(cwd);
  if (scratch !== cwd || dirname(scratch) !== tempRoot || !basename(scratch).startsWith("web-cv-")) {
    throw Error("Unexpected CV scratch directory");
  }
  rmSync(scratch, { recursive: true, force: true });
}
```

`COPYFILE_EXCL` protects an existing destination. On a retry with a previously verified target, run the green checks. An unexpected pre-existing target needs owner review.

## Green

Run `npx --no-install biome check --write tests/public-safe-cv.test.ts`, `npm test -- tests/public-safe-cv.test.ts`, `npm run check`, then `git status --short -- public/cv tests/public-safe-cv.test.ts`. One CV and the test are the task outputs. Include the sanitized PDF in the authorized implementation change. Delete the one-off module with `Remove-Item -LiteralPath "$env:TEMP/strip-portfolio-web-cv.mjs"`. qpdf is an execution-time tool on the owner's machine. CI uses the Node detector.
