---
model: haiku
effort: low
reason: Apply the specified mechanical edits.
---

# Document the public-safe check

## Harness and verification

Use `npm test` and `npm run check` from the repository root. This task changes documentation. Verify the new files and the two standards entries with `git diff --check` and `rg -n "Public-safe guard|public-safe guard" docs/architectures docs/knowledges`.

## Implementation

Create `docs/knowledges/features/public-safe-guard.md` with the following content.

```markdown
# Public-safe guard

Run `npm run check` before submitting changes. The guard inspects the working tree using the Git index plus nonignored untracked paths. A violation prints `path:line: rule`. For a binary or file-level rule, the line is 1. Use the location to review the file locally.

## Text and file rules

Raw CSV, TSV and spreadsheet extensions fail anywhere in the repository. Under `content/`, `src/` and `public/`, URLs must name an approved host and email addresses must match an approved address in `scripts/public-safe-allowlist.json`. The XML namespace list applies to recognized W3C namespace URIs. Add public hosts and addresses only after review.

Text under those three folders, `docs/` outside `docs/reference/`, and root Markdown files is checked for IPv4 literals, legacy ASP.NET Web Forms links, insecure HTTP links and internal-style hosts in URLs and email addresses. Documentation may show localhost, the specified loopback address, and RFC 5737 addresses. Plain dictionary keys such as `nav.home` are ordinary text.

## Binary metadata

Before adding a PDF, PNG or JPEG, strip its metadata locally. The guard inspects every matching file in the Git file list. It checks PDF Info fields and XMP, including Flate-compressed streams, PNG text, EXIF and timestamps, and JPEG application metadata and comments. An unreadable structure or inspection limit produces `uninspectable-binary`. Use a fresh export if the file cannot be inspected. PDF inspection is a metadata check, not a general PDF validator.

The published CV lives at `public/cv/Sawettachat_Suthum_CV.pdf`. Its source is the approved address-free web CV in D20. Rewrite it with qpdf, remove the Info dictionary and XMP, check the output with qpdf and run `npm run check` before adding it to a change. CI requires Node and Git for these checks.

## Tests

`npm test -- tests/public-safe.test.ts tests/public-safe-metadata.test.ts tests/public-safe-cv.test.ts tests/biome-security.test.ts` checks scope, rule output, compressed PDF data, image structures, the published CV and direct HTML injection.
```

Create `docs/architectures/public-safe-guard.md` with the following content.

```markdown
# Public-safe guard

The `check` npm script runs Biome, Next type generation, TypeScript and `scripts/check-public-safe.ts` in sequence. Biome enforces `security/noDangerouslySetInnerHtml` at error level. The Node guard reads paths from Git, applies text rules to scoped files and checks PDF, PNG and JPEG metadata across the repository. It processes one file at a time and sends only file, line and rule to stderr.

The guard uses Node's URL parser and zlib. The committed allowlist lives in `scripts/public-safe-allowlist.json`. qpdf prepares the CV locally. The site has no runtime dependency on the guard or qpdf.

[Usage and diagnostics](../knowledges/features/public-safe-guard.md)
```

In `docs/knowledges/code-standards.md` append this bullet to section 2 immediately before `## 3. Conventions`, preserving a blank line before the heading.

```markdown
- Public-safe guard tests construct synthetic text and metadata-bearing binaries in memory. The CLI test uses a temporary Git repository. The CV test scans the published PDF.
```

Append this bullet to section 4.

```markdown
- 2026-12-01 SPEC-001a: `npm run check` enforces the public-safe guard and Biome's `security/noDangerouslySetInnerHtml` error rule. Diagnostics from the guard contain the file, line and rule.
```

## Green

Run the verification commands above. Expect the new docs and standards line to appear in the search results, all tests to pass and the full check to exit zero.
