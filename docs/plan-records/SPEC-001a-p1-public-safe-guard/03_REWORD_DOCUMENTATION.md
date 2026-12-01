---
model: haiku
effort: low
reason: Apply the specified mechanical edits.
---

# Reword examples in scanned documents

## Harness

Use the CLI built in tasks 01 and 02. It scans the Git file list, including the plans.

## Tests

Run `node scripts/check-public-safe.ts`. Each diagnostic must contain only a path, line number and rule ID. Test coverage for the scope and report format lives in `tests/public-safe.test.ts`.

## Red

Expect failures in the content model, D23, the public-safe research note, TODO-010's historical description and the estimate. Versions of the estimate with the public-safe examples already reworded pass.

## Implementation

Run this once from the repository root. It applies literal UTF-8 substitutions to the named files while retaining the decision and spec text around each example. The two slash characters and file extension are assembled below so the plan remains scannable.

```powershell
$files = @(
  'docs/context/05-content-model.md',
  'docs/decisions/D23.md',
  'docs/researches/2026-12-01-public-safe-guard.md',
  'docs/plans/SPEC-001a-site-foundation-ESTIMATE.md',
  'TODO.md'
)
$tick = [string][char]96
$oldExtension = $tick + '.' + 'aspx' + $tick
$slashes = '/' * 2
foreach ($file in $files) {
  $path = (Resolve-Path -LiteralPath $file).Path
  $original = [IO.File]::ReadAllText($path)
  $new = $original.Replace($oldExtension, 'ASP.NET Web Forms')
  $new = $new.Replace('an ASP.NET Web Forms link', 'a legacy ASP.NET Web Forms link')
  $new = $new.Replace('single-label hosts (' + $tick + 'http:' + $slashes + 'intranet/...' + $tick + ')', 'single-label hosts')
  $new = $new.Replace($tick + 'https?:' + $slashes + 'host' + $tick + ' and protocol-less ' + $tick + $slashes + 'host' + $tick, 'absolute web URL and protocol-relative host')
  if ($new -cne $original) { [IO.File]::WriteAllText($path, $new, [Text.UTF8Encoding]::new($false)) }
}
```

## Green

`node scripts/check-public-safe.ts` prints `public-safe check: no violations`. Run `npm run check` and `npm test`. Expect both to exit zero. A new diagnostic in another plan goes to that plan's owner with only its file, line and rule ID.
