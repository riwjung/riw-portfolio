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
