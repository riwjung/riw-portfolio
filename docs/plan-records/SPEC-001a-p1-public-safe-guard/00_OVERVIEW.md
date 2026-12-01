---
model: haiku
effort: low
reason: Apply the specified mechanical edits.
---

# Public-safe guard

Read this overview before each task. Run the tasks in order after the site-foundation plan audit is ALIGNED. Work from the repository root with Git, the installed npm dependencies and Node 26. On Windows, if necessary prepend `C:\nvm4w\nodejs` to the current shell's PATH. Each task belongs to one executor. The model names in the manifest are the project's configured executor aliases.

R34 through R38 and R42 cover approved public URLs and email addresses, generic documentation rules, binary metadata, diagnostic redaction, rewording and Biome's HTML rule. AC21 and AC22 use synthetic fixtures. AC23 uses the public CV only after sanitization. AC31 exercises the installed linter.

## Task manifest

- [x] 01_TEXT_AND_CLI.md (sonnet/medium). Apply the allowlist, scoped checks and redacted reporting.
- [x] 02_BINARY_METADATA.md (sonnet/medium). Retry the PDF Title correction and metadata tests before task 05. The PNG, JPEG and CLI integration are already implemented.
- [x] 03_REWORD_DOCUMENTATION.md (haiku/low). Reword historical examples in the five listed files.
- [x] 04_BIOME_RULE.md (sonnet/medium). Require the explicit rule and test the real Biome binary.
- [x] 05_WEB_CV.md (sonnet/medium). Check qpdf, strip the approved web CV and validate the result.
- [x] 06_DOCUMENTATION.md (haiku/low). Add usage, architecture and standards notes.

## Interface Ledger

| Task | Creates or edits | Exports or consumes |
| --- | --- | --- |
| 01 | `scripts/check-public-safe.ts`, `scripts/public-safe-allowlist.json`, `tests/public-safe.test.ts` | Exports `SourceFile = { path: string; text: string }`, `Violation = { path: string; line: number; rule: string }`, `findViolations(files: readonly SourceFile[]): Violation[]` and existing `needsTextScan(path: string): boolean`. Reads `hosts`, `emails`, `xmlNamespaceHosts`. Git CLI diagnostics are `path:line: rule`. |
| 02 | `scripts/check-public-safe.ts`, `tests/public-safe-metadata.test.ts` | Exports `BinaryFile = { path: string; bytes: Uint8Array }` and `findMetadataViolations(files: readonly BinaryFile[]): Violation[]`. The CLI consumes both pure checks. |
| 03 | `docs/context/05-content-model.md`, `docs/decisions/D23.md`, `docs/researches/2026-12-01-public-safe-guard.md`, `docs/plans/SPEC-001a-site-foundation-ESTIMATE.md`, `TODO.md` | Historical example wording only. No register statuses, IDs, contracts or scope change. |
| 04 | `biome.json`, `tests/biome-security.test.ts` | Configures `linter.rules.security.noDangerouslySetInnerHtml`. |
| 05 | `public/cv/Sawettachat_Suthum_CV.pdf`, `tests/public-safe-cv.test.ts` | Consumes `findMetadataViolations` and produces the exact CV path consumed by p2 and p4. |
| 06 | `docs/knowledges/features/public-safe-guard.md`, `docs/architectures/public-safe-guard.md`, `docs/knowledges/code-standards.md` sections 2 and 4 | Documents the CLI, test harness, Biome setting and local qpdf step. |

## Battleground outcomes

D23 and the linked public-safe research settle the allowlist, zero-dependency metadata detector and one-off qpdf rewrite. D20 identifies the one permitted input. The estimate specifies the shared symbols, output paths and exact Biome rule. These choices need no further architectural decision.

## Cross-Plan Assumptions

The allowlist uses the three public URL hosts and places the fourth host in the XML namespace list. p2 and p4 use the existing allowlist and CV path. p3 stores unmodified font licenses in the root `fonts/` folder per D28. New plan files are scanned as documentation, so negative fixtures in task manifests assemble forbidden samples at runtime. p2 owns the schema changes to the content model after task 03. p4 and p5 append their own standards notes after task 06. p5 owns the aggregate site-foundation feature document. qpdf availability is checked at execution.

## Proto-Spec Candidates

None. D23 and the approved spec define the current binary formats and text rules.

## Open questions

None.
