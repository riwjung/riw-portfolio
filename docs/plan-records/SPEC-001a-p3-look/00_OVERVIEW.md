# Plan p3: Theme B and local fonts

- Spec: [SPEC-001a](../../specs/SPEC-001a-site-foundation.md), APPROVED, Spectre audit PASSED.
- Contract: [estimate](../SPEC-001a-site-foundation-ESTIMATE.md), including the owner checkpoint and D28.
- State: aligned in the cross-plan audit. Execution starts after p2 in the selected local order.
- Owns R20, R21 and R43. p5 checks AC29, AC30 and AC32 against the final export.

Read this overview before applying any task. Work on the existing `plan/spec-001a` branch. Do not commit, push or deploy.

## Task manifest

| Order | Task | Executor model | Effort | Depends on |
|---|---|---|---|---|
| 1 | [x] `01_FONT_FILES.md` | haiku | low | Existing harness; registry access |
| 2 | [x] `02_FONT_MODULE.md` | sonnet | medium | 01 |
| 3 | [x] `03_THEME_TOKENS.md` | sonnet | medium | 02 |
| 4 | [x] `04_SITE_ICON.md` | haiku | low | Existing harness |
| 5 | [x] `05_PLACEHOLDER_WIRING.md` | sonnet | medium | 01 through 04 |
| 6 | [x] `NN_DOCUMENTATION.md` | haiku | low | 05 |

Model names are the repository's Claude aliases. The Codex orchestrator maps them explicitly to its available models without changing the executor's role. This session resumed the two existing task files rather than replacing their approved font choices.

## Interface Ledger

| Task | Creates or edits | Exports or consumes |
|---|---|---|
| 01 | `fonts/{bai-jamjuree,ibm-plex-sans-thai,ibm-plex-mono}/`, `tests/fonts-files.test.ts` | Thirteen pinned woff2 files, three unedited licences and three provenance files |
| 02 | `src/lib/fonts.ts`, `tests/fonts-module.test.ts` | Exports `fontVariableClassNames: string`; consumes the thirteen files from 01 |
| 03 | `src/app/globals.css`, `tests/theme-tokens.test.ts` | Twelve `--color-*` tokens and three `--font-*` tokens; consumes the five CSS variables installed by 02 |
| 04 | `src/app/icon.svg`, `tests/site-icon.test.ts`; deletes `src/app/favicon.ico` | Native Next.js file-based icon route; no TypeScript exports |
| 05 | `src/app/layout.tsx` | Temporary consumer of `fontVariableClassNames`; preserves existing metadata and children |
| NN | Adds the fonts row to `docs/architectures/tech-stack.md` | Documents root `fonts/`, font stacks and provenance; does not replace other rows |

## Cross-Plan Assumptions

- p2 may create `src/lib/` first; 02 adds only `fonts.ts`. No dependency on p2 imports exists.
- The font contract names three main CSS variables. The existing task 02 additionally defines `--font-bai-jamjuree-th` and `--font-plex-sans-thai-th` to keep the two script subsets in separate faces. The exported TypeScript symbol and the public Tailwind utilities are unchanged. See the existing font battleground.
- `font-display` stacks Bai Jamjuree Latin then Thai; `font-sans` stacks Plex Sans Thai Latin then Thai; `font-mono` stacks Plex Mono Latin then Plex Sans Thai Thai. Each ends in its generic family. All five calls use `preload: false`; secondary weights are never preloaded.
- 03 uses `@theme static` to retain unused tokens in compiled CSS. Biome lowercases hex values, and the production CSS minifier may shorten white to `#fff`. p5 must compare normalized colour values rather than uppercase source strings.
- p4 deletes `src/app/layout.tsx` after 05 and applies the font classes to its locale root layout. p5 applies them to its root redirect and global 404. The temporary edit creates no lasting ownership conflict.
- Build-output helpers and `test:build` remain p4's property. 05 runs a complete one-off export check without adding that harness early. p5 supplies permanent export regression tests.
- The only colour literals allowed under `src/` are in `globals.css` and `icon.svg`. Default palette utilities must not appear in later components.
- Every font family's `OFL.txt` and `SOURCE.md` lives at root `fonts/`, outside the guard's content scan, per D28. Licence bytes are never edited.
- The final feature document belongs to p5. NN contributes only the fonts architecture row; p5 incorporates these facts into `site-foundation.md`.

## Battleground outcomes

The interrupted planner recorded debates for `02_FONT_MODULE`, `03_THEME_TOKENS` and `05_PLACEHOLDER_WIRING`. They choose separate Latin/Thai loader calls, a single static theme block, and wiring the fonts into the disposable placeholder layout before p4 replaces it. Their historical spike claims are retained as earlier evidence; the resumed planning session does not claim to have repeated those browser or build experiments.

## Verification

Each task runs its stated red/green checks and the existing standards command. Final p3 validation is `npm run check`, `npm test`, `npm run build` and the one-off export inspection in 05. The final site must still pass p5's acceptance and performance checks. A failure against those bars is a defect to fix before verification, not a deferred enhancement.

## Proto-Spec Candidates

None. Font loading changes needed to meet AC25 belong to this specification.
