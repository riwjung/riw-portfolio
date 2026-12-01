---
model: haiku
effort: low
reason: One exact architecture-table insertion; final feature documentation belongs to p5.
---

# Final task: Document local fonts

Read `00_OVERVIEW.md`. All five preceding tasks must pass.

## Harness and tests

This task adds no behavior. Do not create a test for a documentation row. Validate the diff and run `npm run check` to scan the new prose with the public-safe guard.

## Implementation

In `docs/architectures/tech-stack.md`, immediately after the existing Tailwind styling row, insert exactly:

```markdown
| Fonts | Committed woff2 files under root `fonts/`, loaded with `next/font/local`; Bai Jamjuree for display, IBM Plex Sans Thai for body, IBM Plex Mono for Latin labels with Plex Sans Thai for Thai glyphs; unedited `OFL.txt` and pinned-package `SOURCE.md` per family | D21, D28 |
```

Do not rewrite the document. Preserve the Zod row p2 adds and the axe row p5 adds. `docs/knowledges/features/site-foundation.md` belongs to p5's final documentation task; it must include the font facts recorded here and in this plan's overview. This respects the estimate's shared-document ownership table.

## Verification and handoff

Run `npm run check`, `npm test` and `git diff --check`. Report exact outcomes to the orchestrator. Leave the plan in `docs/plans/` until the Verifier has completed its audit. Do not mark any spec criterion complete merely because its planned test exists. Do not commit or deploy.
