# Battleground: how plan p3 proves the fonts, tokens and icon in a real build

- **Plan**: SPEC-001a-p3-look, task 05
- **Date**: 2026-12-01
- **Format**: argued by the Planner (no contender subagents in this session).
- **Judged by**: Security (#1), Low Technical Debt (#2), Fast Implementation (#3)

## The problem

Plan p3 runs before p4 (the `[lang]` layout). Nothing imports `src/lib/fonts.ts` yet, so `next build` never compiles the font calls, never checks the file paths, and never emits the woff2 files. Unit tests with a mocked `next/font/local` cannot catch a wrong path or a loader error. p5 proves AC29, AC30 and AC32 on `out/`, but only after p4.

## Contenders

### A. Apply `fontVariableClassNames` in the existing placeholder `src/app/layout.tsx` and verify `out/` with shell checks
- Security: no difference.
- Debt: the placeholder layout is deleted by p4 (Shared Contract), so the edit costs nothing later. p3 adds no committed test that imports the layout, so p4's deletion cannot break `npm test`.
- Speed: a 3-line change and a verification script run once.

### B. Add a throwaway route that imports the fonts, build, then delete it
- Debt: extra files to create and remove, and an unreviewed state in between. The final repo would not prove anything for later readers.

### C. Skip the build proof and let p4 find problems
- Speed: fastest now. A wrong font path or a Turbopack loader error would surface in p4, a plan with 12 tasks, where it is harder to place. Rejected.

### D. Commit a build-output test now (`tests/build/`)
- The build-output helper and `test:build` script belong to p4 (Shared Contract). Duplicating them in p3 creates two owners. Rejected.

## Winner: A

The verification script is run from the task and is not committed. p5's committed build-output tests repeat the same checks on the final site.
