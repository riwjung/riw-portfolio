---
id: RES-003
topic: "TODO-010: wider public-safe guard and metadata in binary files"
status: COMPLETED
created_at: "2026-12-01"
investigator: "Researcher"
target_spec: "General (feeds TODO-010, SPEC-001, SPEC-002)"
---

# Research Spike: wider public-safe guard and file metadata

## 1. Executive Summary & Recommendation for Spectre

**Text rules (recommendation: option c, allowlist first, local denylist optional).** The only rule that works in CI without writing the company's internal names into the public repo is an **allowlist of permitted URL hosts and exact email addresses** for `content/`, `src/` and `public/`. Anything outside the list fails, so unknown internal hosts are caught without ever being named. Add a few **generic** deny rules that name no company: `http://` (non-https), single-label hosts, and internal-style suffixes (`.local`, `.lan`, `.corp`, `.internal`, `.intranet`, `.home`). Optionally add a **local denylist** read from an untracked file or an environment variable, for the real internal domain names. It protects only the machines and CI runs that have it, so it is a second net and never the only one. For `docs/` and the root `*.md` files use only the deny-class rules (no allowlist, because docs legitimately cite many public hosts), skipping `docs/reference/`.

**Binary metadata (recommendation).** Do not add a dependency. (1) Strip once, by hand, with **qpdf** (PDF) and a plain re-save or ImageMagick/sharp (images) before committing. (2) Add a zero-dependency **detector** in `scripts/check-public-safe.ts` that fails `npm run check` on PDF Info/XMP/incremental-update leftovers and on PNG/JPEG metadata chunks. I built and ran both halves in a scratch folder (details in section 4). The two traps found by experiment: `exiftool -all=` on a PDF is reversible by design (old data stays in the file), and a naive byte grep misses metadata hidden in compressed PDF object streams, so the detector must inflate streams (Node's built-in `zlib` is enough).

Everything below is ranked Security #1, Low Tech Debt #2, Speed #3. The owner decides.

## 2. Research Intent & Live Web Search Queries
- **Objective**: how to widen `scripts/check-public-safe.ts` without publishing internal names, and how to detect and strip file metadata on Windows.
- **Live fetches / searches**:
  - `"exiftool Windows download standalone executable exiftool.org install Windows 2026"`
  - `"qpdf Windows install winget qpdf.qpdf release msvc64 zip latest version"`
  - Fetched: exiftool PDF tag documentation, qpdf CLI reference, sharp output documentation, W3C PNG spec 3rd edition, Microsoft Office "remove hidden data" page, the qpdf GitHub release API, npm registry metadata for candidate packages.
- **Experiments** (all outside the repo): qpdf 12.4.2 (msvc64 zip from GitHub releases) on hand-made sample PDFs; `@cantoo/pdf-lib` 2.11.1 copy-pages; a zero-dependency detector run on synthetic PDF/PNG/JPEG files. No file from the owner's Resume folder was read; the samples are fully synthetic ("Sample Author", `example.com`).

## 3. Text rules: allowlist vs denylist

### 3.1 Facts about the current repo
- `scripts/check-public-safe.ts` scans only `content/`, `src/`, `public/` (non-binary), for IPv4 and ASP.NET Web Forms; any CSV/spreadsheet is flagged repo-wide (`RAW_DATA_EXTENSIONS`). CI (`.github/workflows/ci.yml`) runs `npm run check` on pull requests and pushes to `main`, on GitHub-hosted runners.
- The repo is public (D03), so the script, its tests, its allowlist and its CI logs are all public. Anything written in them is published.
- Existing docs outside `docs/reference/` mention `127.0.0.1` (`docs/knowledges/code-standards.md`) and the literal ASP.NET Web Forms rule (`docs/context/05-content-model.md`), so a docs scan with today's two rules would flag them. Public hosts cited in docs (`nextjs.org`, `vercel.com`, `github.com`, `www.linkedin.com`, ...) would make an allowlist for docs noisy.
- Existing history: the bootstrap reference docs under `docs/reference/` already contain IPv4-looking strings and ASP.NET Web Forms; they are excluded by design.

### 3.2 Options
| Option | Catches | Publishes company names? | Works in CI? | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **(a) Allowlist** of URL hosts and exact email addresses for `content/`, `src/`, `public/` | Any unknown host or address, including internal ones never seen before | No (the list holds only public hosts such as the owner's profile sites and the site's own domain) | Yes | Edit one list when a new public link is added (a deliberate, reviewed step) |
| (b) Denylist from an untracked local file | Only names someone remembered to list | No (file is untracked) | **No** (CI and other machines lack the file) | Easy to forget; silent when the file is missing |
| **(c) Both** | A + extra net for names that look public (an internal host on a public-looking domain suffix is still not on the allowlist, so (a) catches it; (b) adds protection for `docs/` where there is no allowlist) | No | (a) yes, (b) partly | Small |
| (d) Denylist as SHA-256 hashes committed to the repo | Matches known names without spelling them | Not directly, but a hash of a guessable name (a domain built from a public company name) can be confirmed by anyone | Yes | Weak: gives a false sense of secrecy; rejected |
| (e) Denylist in a GitHub Actions secret | Same as (b), also in CI | No | Yes, **except fork pull requests**, which do not receive secrets | Needs setup; a violation message that echoes the match would print the name into the public CI log |

Recommendation: (c) = (a) as the mandatory rule, (b) or (e) as an optional second net. If (e) is used: print only the rule name, file and line number for denylist hits, never the matched text, and skip (do not fail) with a visible warning when the variable is absent.

### 3.3 Concrete rules (shape only)
1. **URL hosts**: extract every absolute web URL and protocol-relative host from scanned text. Fail if the host is not in `scripts/public-safe-allowlist.json` (exact host or `*.suffix` entries, for example the owner's profile sites and the deployed site). Also allow namespace/URI strings that code legitimately contains (for example the SVG namespace host) by listing them explicitly rather than adding a blanket exception.
2. **Non-https**: fail on any `http://` URL except `http://localhost`/`127.0.0.1` in `docs/` and tests, never in `content/` or `public/`.
3. **Generic internal-looking hosts**, no company names: single-label hosts (no dot), and suffixes `.local .lan .corp .internal .intranet .home .localdomain`. These are listed by IANA/RFC conventions, not by employer.
4. **Emails**: find `[\w.+-]+@[\w.-]+`; fail unless the full address is in the allowlist (exact addresses, not whole domains, so adding the owner's public address does not allow every address at that provider). `mailto:` links are covered by the same regex.
5. **IPv4**: keep the current rule, plus an explicit exception only for loopback (`127.0.0.1`) and the RFC 5737 documentation ranges when scanning `docs/`.
6. **Local denylist (optional)**: `.public-safe-denylist` (add to `.gitignore`; the current `.env.*` pattern does not cover it) or `PUBLIC_SAFE_DENYLIST`, one case-insensitive substring or regex per line, scanned over all text files. Messages show rule, path and line only.
7. **Whole-repo text scan vs only three folders**: the root files (`README.md`, `TODO.md`, `HANDOFF.md`, `AGENTS.md`, `CLAUDE.md`) and `docs/` are public too. Scan them with the deny-class rules (2, 3, 5 and the local denylist), skipping `docs/reference/` and `package-lock.json`. Do not apply the host/email allowlist there.
8. **Rule documentation in docs**: `docs/context/05-content-model.md` spells out ASP.NET Web Forms. Either reword it ("an old-style web-form URL extension") or let the guard skip a clearly marked doc line; prefer rewording, since the guard has "no suppression comments" in spirit (code standards).
9. **History**: the guard sees the working tree only. Before the first push of any history that contained real content (the repo now has a remote), run the same rules once over `git log -p`. Removing a leak from later commits does not remove it from history.
10. **Tests**: extend `tests/public-safe.test.ts` with one failing and one passing case per rule, and a test that the committed allowlist contains no entry with a company name (cannot be automated without naming it; use review instead). Keep the matched-text echo only for non-denylist rules.

## 4. Metadata in binaries

### 4.1 What can leak (sources and experiment)
- **PDF**: the Info dictionary (`Author`, `Creator`, `Producer`, `Title`, `Subject`, `Keywords`, dates) and the XMP packet in the catalog's `/Metadata` stream (author, tool, document IDs, sometimes paths). Office stores "author, subject, and title", the last-saved-by name, and, for some products, file paths and template names; a Word title can be the source file name. [1][3] A Word export may also carry a Document-properties option; I did not verify its exact label, treat as an item to check in the export dialog.
- **PNG**: `tEXt`, `zTXt`, `iTXt` (keyword/text pairs, for example Author, Software, Comment), `eXIf` (EXIF), `tIME` (last-modified time). [4]
- **JPEG**: APP1 (Exif and XMP, including GPS and an embedded thumbnail), APP13 (Photoshop/IPTC), COM comments. This is from my knowledge of the format and from the segment layout I parsed in the spike; I did not fetch a spec page for it.
- Experiment on a hand-made PDF that has Info (`Author`, `Creator`, `Producer`, a Windows-style path as `Title`), XMP, and a link annotation: all of it was present in the base file. Also tested a file with an **incremental update** that replaces the Info and catalog with empty ones (what `exiftool -all=` produces). A viewer shows no author, but the old strings are still in the file bytes (`grep` still finds the author twice).

### 4.2 Detection with zero new dependencies (spike, ~40 lines, node:zlib only)
- **PDF**: read the file as bytes; collect the raw text plus every `stream ... endstream` body that `zlib.inflateSync` can decode (this reveals object streams); search for `/Author /Creator /Producer /Title /Subject /Keywords /CreationDate /ModDate`, `/Metadata`, `<x:xmpmeta`, a Windows path pattern (`[A-Za-z]:\`), `\Users\`; flag more than one `%%EOF` (incremental update); flag `/EmbeddedFile`. Result on my samples: base, object-stream version and incremental version all **flagged**; the qpdf-stripped files and the pdf-lib re-created file were **clean**.
  - Experiment finding: after `qpdf --object-streams=generate`, the Info strings are compressed and a plain byte search for the author name finds only the (uncompressed) XMP copy; the inflate step is what finds the Info dictionary. So a byte grep alone is not a reliable guard.
  - Known false positives: a **linearized** PDF legitimately has two `%%EOF` markers (my `qpdf --linearize` output was flagged for that reason); and my first Windows-path regex matched `x:x` inside XMP (needs `\b[A-Za-z]:\\`). Both are fixable (treat two `%%EOF` as fine when the file is linearized, tighten the regex), and both fail safe.
  - Known limit: an encrypted PDF is not inspected (the guard should fail on `/Encrypt`).
- **PNG**: walk chunks from byte 8 (length, type, data, CRC). Fail on `tEXt zTXt iTXt eXIf tIME` and on any unknown private ancillary chunk (first letter lower-case). Clean image passed; image with a `tEXt Author` chunk was flagged.
- **JPEG**: walk markers until `SOS`. Fail on APP1, APP13, COM. Clean passed; a file with an Exif APP1 was flagged.
- **WebP / others**: `public/` should accept only formats the guard understands (PDF, PNG, JPEG, ICO, plain text, fonts); anything else is flagged by name until a parser exists. WebP stores EXIF/XMP in RIFF chunks; add a parser only if the project uses WebP.
- **One small dependency alternative**: `@cantoo/pdf-lib` (MIT, 2.11.1, modified 2026-09-15 on npm) can read Info and the catalog in object streams; the original `pdf-lib` was last published 2022-05-12 and is unmaintained. For images, `exifr` was last modified 2022-05-01 (stale). A parser dependency buys little over the zero-dependency walker for three files, so I do not recommend it for the guard.

### 4.3 Stripping on Windows
| Tool | Windows availability | Removes Info + XMP in a PDF? | Removes incremental-update leftovers? | Can it break the file? |
| :--- | :--- | :--- | :--- | :--- |
| **qpdf 12.4.2** (Apache-2.0) | Zip `qpdf-12.4.2-msvc64.zip` on GitHub releases (I downloaded and ran it), installer on SourceForge, `winget install QPDF.QPDF`, Chocolatey | Yes: `qpdf --remove-info --remove-metadata in.pdf out.pdf`. Per the docs `--remove-info` omits all Info entries except `/ModDate`; `--remove-metadata` drops the XMP stream [2]. **Tested**: Author, Creator, Producer, the path-style title and the XMP all gone; the `/Info` key itself disappeared | Yes: a normal qpdf rewrite discards unreferenced objects ("Ordinarily any object that is not referenced in a traversal of the document from the trailer dictionary will be discarded" [2]). **Tested** on the incremental sample: strings gone, one `%%EOF` | Rewrote my sample with `qpdf --check` clean and the link annotation preserved. Low risk (qpdf is a structural rewriter). Do not use on signed PDFs (signature breaks). Keep the original and compare visually |
| exiftool 13.59 (Perl; Windows zip, current per exiftool.org, 2026-05-27) | Zip from exiftool.org (hosted via SourceForge); rename `exiftool(-k).exe`; Chocolatey package exists | Writes an **incremental update**; per its docs this is "fast and reversible" [1] and deleting the `PDF-update` pseudo-group recovers the original | **No** by itself. The docs say the old information "may be removed permanently using the qpdf utility" with `qpdf --linearize in.pdf out.pdf` [1] | Not tested here (not installed). Works well for images |
| `qpdf --linearize` alone | as above | Drops unreferenced objects, but does not remove a live Info dictionary | Yes (tested: strings gone) | Linearized output has two `%%EOF`, see detector note |
| `@cantoo/pdf-lib` copy pages into a new document | npm, MIT, pure JS | **Tested**: a new document with the page copied had no Info and no XMP; link annotation survived (visible via `qpdf --json`). Default save adds a "pdf-lib" Producer unless metadata update is disabled | Yes (new file) | Higher risk: copying pages drops outlines, named destinations, form fields, tagged-PDF structure (accessibility); fonts are carried. Needs a dependency just for stripping |
| sharp 0.35.6 (Apache-2.0, native binaries) | npm with Windows prebuilt binaries | n/a (images) | n/a | **Strips all metadata by default** on output ("By default all metadata will be removed, which includes EXIF-based orientation" [5]); use `keepMetadata()` only if you want it. Re-encoding a PNG is lossless; a JPEG re-encode is lossy unless a lossless tool is used |
| ImageMagick `magick in.png -strip out.png` | Installer / winget; not installed here | n/a | n/a | Not tested. Re-encodes JPEG (lossy) |
| Other options | Windows "Properties > Details > Remove Properties and Personal Information" | Partial (EXIF in JPEG/PNG only; not reliable for PDF) | n/a | Easy but cannot be verified without the detector |

For a Word-generated CV: also remove it at the source (Document Inspector or the export dialog) [3], then run qpdf, then run the detector. For the portrait (PNG, 365x487): re-save through a tool that writes no text chunks (sharp default, or `magick -strip`), then run the detector.

### 4.4 Recommended workflow
1. Owner (or an agent in SPEC-002) runs once per binary: `qpdf --remove-info --remove-metadata cv.pdf public/cv.pdf`, and for the image a strip tool of choice.
2. `npm run check` runs the detector on every file under `public/` (and any PDF/PNG/JPEG elsewhere in the repo). It fails with the rule and the file name, never printing metadata values for the denylist rule.
3. Do not add a strip script to the repo: three files, one-off command, documented in `docs/` is lower debt than a script plus a binary dependency. Revisit if binaries start to change often.
4. Remaining leak surfaces the detector cannot judge: the visible text of the PDF, hyperlink targets (check them against the URL allowlist: `qpdf --json` lists `/URI` values, or the detector can scan inflated streams for `/URI (`), and embedded fonts or images inside the PDF that carry their own metadata (rare).

## 5. Comparison Matrix (gb-sdlc priorities)
| Choice | Security (#1) | Tech debt (#2) | Speed (#3) | Status |
| :--- | :--- | :--- | :--- | :--- |
| Host/email allowlist + generic deny rules | Strong, works in CI, names nothing | One JSON list to maintain | Quick | **Recommended** |
| Local/secret denylist | Extra net, partial | Small, but silent when missing | Quick | Optional addition |
| Committed hash denylist | Weak | Small | Quick | Rejected |
| Zero-dep metadata detector + manual qpdf/strip | Strong for the three known file kinds | ~60 lines, tested | About half a day | **Recommended** |
| exiftool alone for PDFs | Weak (reversible) | Extra tool | Quick | Rejected unless followed by qpdf |
| pdf-lib copy as strip step | Good | Dependency, can drop PDF structure | Medium | Rejected |

## 6. Security & Risk Analysis
- **The guard's own files are public**: the allowlist, tests, error messages and CI logs must not contain internal names. Echoing matches is fine for generic rules, not for the denylist.
- **False sense of safety**: the guard checks files in the working tree; history, the PDF's visible text and screenshots are outside it. Screenshots with real data are already listed as never-published (D11) and cannot be machine-checked.
- **Forks and secrets**: GitHub does not pass repository secrets to workflows from fork pull requests, so a secret-based denylist is silently absent there; the allowlist still protects.
- **Trust in tools**: qpdf (Apache-2.0, maintained; 12.4.2 is the latest release on GitHub as of this note) and exiftool (Perl, long-lived, single maintainer) were downloaded or read from official project pages; I ran qpdf only on synthetic files.
- **Owner data**: the owner's own public email and profile links go into the allowlist as exact public values; nothing else personal. Company name and domains must not be added to any tracked file.

## 7. References & Verified URLs
- [1] [ExifTool PDF tags](https://exiftool.org/TagNames/PDF.html) (fetched 2026-12-01): Info tags; PDF writes use an incremental update that is "fast and reversible"; permanent removal with `qpdf --linearize`. Also [exiftool.org](https://exiftool.org/) via search: version 13.59 dated 2026-05-27, Windows zips via SourceForge.
- [2] [qpdf CLI reference](https://qpdf.readthedocs.io/en/stable/cli.html) (fetched 2026-12-01): `--remove-info`, `--remove-metadata`, orphaned objects discarded. The page was read only up to character 100000 of about 137000.
- [3] [Microsoft: remove hidden data and personal information by inspecting documents](https://support.microsoft.com/en-us/office/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks-356b7b5d-77af-44fe-a07f-9aa4d085966f) (fetched 2026-12-01): author, subject, title, last-saved-by, file paths, templates.
- [4] [W3C PNG Specification, Third Edition](https://www.w3.org/TR/png-3/) (fetched 2026-12-01): `tEXt`, `zTXt`, `iTXt`, `eXIf`, `tIME` chunk definitions. The keyword list section was not in the part I could read.
- [5] [sharp: output options](https://sharp.pixelplumbing.com/api-output/) (fetched 2026-12-01): metadata removed by default; `keepMetadata()`.
- [6] [qpdf releases](https://github.com/qpdf/qpdf/releases) via the GitHub API (2026-12-01): latest v12.4.2, `qpdf-12.4.2-msvc64.zip`. Winget id `QPDF.QPDF` reported by a web search (not verified by running winget).
- [7] npm registry (queried 2026-12-01): `@cantoo/pdf-lib` 2.11.1 (MIT, 2026-09-15), `pdf-lib` 1.17.1 (2022-05-12), `sharp` 0.35.6 (Apache-2.0, 2026-11-28), `exifr` 7.1.3 (2022-05-01).

Spike files (outside the repo): `scratchpad/research-b/spike/` (`mk.mjs` sample builder, `det.mjs` detector, qpdf outputs `s1`..`s4`), `scratchpad/research-b/dl-qpdf/`.

## 8. Not verified
- exiftool and ImageMagick were not installed or run; their behaviour here comes from documentation only.
- No PDF viewer rendering comparison was done (only `qpdf --check` and link presence).
- Real Word-exported PDFs (these are in the owner's Resume folder, off limits): the exact set of fields and whether Word writes the Info dictionary into an object stream was not checked; the detector inflates streams to cover both cases.
- JPEG segment details are not backed by a fetched spec page.
- A JPEG metadata strip was not tested (no real JPEG; only a synthetic marker walk).
