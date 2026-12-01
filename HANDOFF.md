# Project Handoff & Session State (`HANDOFF.md`)

> **Role & Purpose**: This document preserves cross-session continuity between human developers and autonomous AI agents.
> **Rule for Incoming Agents**: Always read this file at the start of a session to understand current status, what has been completed, in-flight work, and immediate next steps. Update this file before concluding your session.

---

## 1. Executive Summary & Progress

- **Project Status**: `IDLE` <!-- INITIALIZED | SPEC_DRAFTING | PLANNING | EXECUTING | VERIFYING | IDLE -->
- **Last Updated**: 2026-12-01
- **Active Session Agent**: Antigravity
- **Progress Snapshot**: Bootstrap phases 0 to 3 are pushed to GitHub (`origin/main`, 2026-12-01). `SPEC-001a` (site foundation and `TODO-010`) completed all 31 tasks across plans p1 to p5 and passed independent acceptance verification and the OWASP Top 10 audit (`PASS`). Verified plans, estimate, plan audit, and `security-audit.md` are archived in `docs/plan-records/`, and `SPEC-001a` is `COMPLETED`. Next steps: open the pull request to run remote GitHub Actions and Vercel preview checks, complete owner mobile and Safari verification, and plan `SPEC-001b` (CSP hashes, `TODO-009`).

### Milestone Checklist
- [x] Bootstrap phase 0: repository skeleton (2026-12-01)
- [x] Bootstrap phase 1: context and decisions (2026-12-01)
- [x] Bootstrap phase 2: gb-sdlc framework (2026-12-01)
- [x] Bootstrap phase 3: Next.js scaffold, toolchain, CI (2026-12-01)
- [x] Repository pushed to GitHub: https://github.com/riwjung/riw-portfolio (public, 2026-12-01)
- [x] `main` ruleset `main-protection` active: pull request required (0 approvals), required check `check-and-test`, force pushes and deletion blocked (2026-12-01)
- [x] Vercel project imported; the placeholder is live at https://riw-portfolio.vercel.app with all five security headers (checked with `curl -I` on 2026-12-01)
- [x] SPEC-001a: site foundation (i18n routing, layout, design tokens and fonts, content schemas, `/` redirect, wider public-safe guard) (verified 2026-12-01)
- [ ] SPEC-001b: CSP hashes (TODO-009)
- [ ] SPEC-002: pages and real content (home, about, projects, case studies)
- [ ] Deploy to Vercel (owner steps in `docs/deployment.md`)

---

## 2. What We Have in Current (Current State)

- **Working Components**:
  - `docs/context/`: overview, current state, architecture (proposal), content model, roadmap, open decisions, glossary
  - `docs/decisions/`: D01–D28
  - `docs/specs/`: `SPEC-001a` (`COMPLETED`), `SPEC-001b` (`APPROVED`), `OUT_OF_SCOPE.md`
  - `.gb-sdlc/`, `.claude/skills/gb-*`: copied from MaeMorKratai `backend/` on 2026-12-01; project wording adjusted in the three skill wrappers and in `GEMINI.md` section 0
  - Next.js scaffold: placeholder page, static export to `out/`, `vercel.json` security headers (also applied to the local E2E server), public-safe guard, CI workflow
  - The public-safe guard checks text against the allowlist and inspects PDF, PNG and JPEG files for metadata.
  - The PDF guard accepts structural Title names in tagged PDFs and detects Title values in metadata. The task 02 retry reproduced both false positives before the fix. All 38 focused guard tests then passed, along with lint, strict type checking and the repository check.
  - Historical examples in the content model, D23, the public-safe research note, the estimate and TODO-010 now pass the full public-safe scan.
  - Biome treats `noDangerouslySetInnerHtml` as an error. The installed CLI reported the rule for the synthetic TSX fixture, and a clean control exited zero with no diagnostics.
  - The approved one-page CV is available at `public/cv/Sawettachat_Suthum_CV.pdf`. qpdf validated its structure and page count. The CV test passed the Node metadata detector, and the source SHA-256 matched its value before the rewrite.
  - Public-safe guard usage and diagnostics are documented in `docs/knowledges/features/public-safe-guard.md`. The architecture is documented in `docs/architectures/public-safe-guard.md`, and the test harness and enforcement are recorded in the code standards.
  - Zod 4.6.7 validates localized strings, the layout profile, projects and dictionaries with strict object schemas.
  - Locale helpers (`src/lib/i18n.ts`), disk content loader (`src/lib/content.ts`), `NEXT_PUBLIC_SITE_URL` validation (`src/lib/site-url.ts`), page metadata (`src/lib/seo.ts`), and static `sitemap.ts` / `robots.ts` routes are complete; `docs/context/05-content-model.md` and `docs/architectures/tech-stack.md` record the p2 schemas and Zod row.
  - Root `fonts/` holds the 13 verified Fontsource 5.3.0 woff2 files (Bai Jamjuree, IBM Plex Sans Thai, IBM Plex Mono), unedited `OFL.txt` licences, and `SOURCE.md` SHA-256 manifests; `src/lib/fonts.ts`, Theme B tokens in `src/app/globals.css`, `src/app/icon.svg` (replacing `favicon.ico`), and the Fonts row in `docs/architectures/tech-stack.md` are complete.
  - Locale app frame (`src/lib/route-locale.ts`, `src/app/[lang]/{layout,page,about/page,projects/page,projects/[slug]/page}.tsx`, `Header`, `MobileMenu`, `LanguageSwitch`, `SkipLink`, `Footer`, `ContactLinks`), `vitest.build.config.mts`, and `docs/context/03-architecture.md` / `docs/knowledges/code-standards.md` p4 notes are complete.
  - Site plumbing (`src/app/(root)/{layout,page}.tsx`, `src/app/global-not-found.tsx`, `vercel.json`, `.github/workflows/ci.yml`, `tests/build/site-plumbing.test.ts`, `e2e/{plumbing-routing,a11y}.spec.ts`) and consolidated foundation docs (`docs/knowledges/features/site-foundation.md`, `docs/context/03-architecture.md`, `docs/architectures/tech-stack.md`, `docs/knowledges/code-standards.md`) are complete.
  - `docs/knowledges/code-standards.md` and `docs/architectures/tech-stack.md`: the toolchain is in place; plans must not re-bootstrap it
- **Architecture & Tech Stack**:
  - Core Stack: Next.js (App Router, static export), TypeScript strict, Tailwind CSS v4, Biome, Vitest, Playwright, Node.js 26
  - Database / Storage: none; content is JSON in the repo (D01)
- **Verification Status**:
  - Tests: `Passing (134 Vitest unit tests across 21 files, 12 build-output tests across 3 files, 31 Playwright Chromium tests) on 2026-12-01, Node v26.14.0`. Independent `gb-verify` ran `npm ci` (202 packages, 0 vulnerabilities), `npm run check`, `npm run build` (14 static pages exported to `out/`), `npm run test:build`, `npm run e2e:local`, `npm audit --audit-level=high` (0 vulnerabilities), `qpdf --check public/cv/Sawettachat_Suthum_CV.pdf`, and `git diff --check` with exit 0. Mobile Lighthouse 13.6.0 on local `out/`: `/en/` and `/th/projects/maemorkratai-tarot/` both scored Performance 100, Accessibility 100, Best Practices 96, SEO 100 (local context; `TODO-012` tracks the Windows `next` static-export prefetch 404).
  - Security Audit: `PASSED (SPEC-001a OWASP Top 10 A01-A10; report in docs/plan-records/SPEC-001a-p5-site-plumbing-quality/security-audit.md)`

---

## 3. Active In-Flight Work

- **Active Spec**: `docs/specs/SPEC-001b-csp-hashes.md` (`APPROVED`, complexity `standard`; queued next after `SPEC-001a` `COMPLETED`). Research notes: `docs/researches/2026-12-01-*`.
- **Active Plan**: None (`SPEC-001a` plans p1 to p5, [estimate](docs/plan-records/SPEC-001a-site-foundation-ESTIMATE.md), [plan audit](docs/plan-records/SPEC-001a-site-foundation-PLAN-AUDIT.md), and [security audit](docs/plan-records/SPEC-001a-p5-site-plumbing-quality/security-audit.md) are archived in [docs/plan-records/](docs/plan-records/)).
- **Current Task In-Flight**: None
- **Active Battleground**: None

---

## 4. Leftovers, Blockers & Next Steps

### Immediate Next Steps (For Next Agent / Developer)
1. [ ] Commit reviewed changes on `plan/spec-001a` (when owner authorizes) and open a pull request to `main` so both GitHub Actions jobs (`check-and-test` and `e2e`) run remotely and Vercel builds a preview.
2. [ ] On the deployed Vercel preview or production URL, check that `/` and `/en` return HTTP 308 to `/en/` with all five headers (`curl -I`), run mobile Lighthouse on `/en/` and `/th/projects/maemorkratai-tarot/` verifying SEO at least 90, and run the owner phone/Safari/Firefox check in `docs/deployment.md`.
3. [ ] Owner adds `e2e` to the required checks on `main-protection`, turns off the Vercel Toolbar for previews if needed, and resolves the SPEC-002 decisions in `docs/context/08-open-decisions.md`.
4. [ ] Plan [SPEC-001b](docs/specs/SPEC-001b-csp-hashes.md) (`TODO-009`) to enforce per-page `<meta>` CSP script hashes and remove `'unsafe-inline'`.

### Leftovers & Technical Nuances
- **Leftover Tasks**: the open items in `docs/context/08-open-decisions.md`.
- **Known Blockers / Warnings**: The repo is public (D03): never copy files from PortfolioWeb\Resume\ except the CV PDF and the portrait. Local Node.js 26 comes from nvm-windows (`C:\nvm4w\nodejs`); a shell or editor opened before the install may still resolve Node.js 22, so check `node -v` first. `main` is protected: work on a branch and merge through a pull request; this machine has no `gh` CLI, so pull requests are opened in the GitHub web UI. Commits use the repo-local `user.email` `sawettachatsuthum@gmail.com`; on any other machine, set it before the first commit. qpdf 12.4.2 is installed at `C:\Program Files\qpdf 12.4.2\bin\qpdf.exe`. Prepend that directory to PATH if the shell does not resolve `qpdf`. Git Bash is installed at `C:\Program Files\Git\bin\bash.exe`. Strip CV metadata in p1 task 05 and use only the approved web CV input. The portrait remains part of SPEC-002.

---

## 5. Proto-Specs & Deferred Ideas

- For improvements or architectural insights discovered during execution that are worth noting for future specs, see [TODO.md](./TODO.md).

---

## 6. Context & Reference Pointers

- **Master Instructions**: [GEMINI.md](./GEMINI.md) | [AGENTS.md](./AGENTS.md)
- **Architectures**: [docs/architectures/](docs/architectures/)
- **Decisions Log**: [docs/decisions/](docs/decisions/)
- **Researches & Spikes**: [docs/researches/](docs/researches/)
- **Completed Plan Records**: [docs/plan-records/](docs/plan-records/)
- **Bootstrap design and plan**: [docs/reference/](docs/reference/)

---

## 7. Session Log

| Date | Who | What |
|---|---|---|
| 2026-12-01 | Owner + Claude Code | Bootstrap design approved. Phases 0–2 done. |
| 2026-12-01 | Owner + Claude Code | Phase 3 done: Next.js scaffold, Vitest, Playwright, CI, vercel.json headers. |
| 2026-12-01 | Owner + Claude Code | Final bootstrap review: commit emails rewritten to the public address before any push; `npm start` serves with the production headers; TODO-009 and TODO-010 added; doc fixes. |
| 2026-12-01 | Owner + Claude Code | Pushed `main` to https://github.com/riwjung/riw-portfolio. Spectre session for SPEC-001 started: split into 001a/001b, D17–D20 recorded. |
| 2026-12-01 | Owner + Claude Code (Spectre) | Research (menu, fonts, Vercel 404, CSP hashes, guard); D21–D26. SPEC-001a and SPEC-001b drafted, Spectre audit PASSED, owner APPROVED. TODO-009 and TODO-010 graduated. |
| 2026-12-01 | Owner + Claude Code | Owner set the `main` ruleset and imported the project into Vercel; production headers verified. Spec commit goes through the first pull request. |
| 2026-12-01 | Plan Estimator (Claude Code) | Sized SPEC-001a into 5 plans with a Shared Contract: `docs/plans/SPEC-001a-site-foundation-ESTIMATE.md`. Status stays `PLANNING`. |
| 2026-12-01 | Owner + Codex | Confirmed the five-plan cut and D28. Resumed the interrupted planning session, completed all five plans, and audited all 31 tasks. The verdict is ALIGNED. No implementation task ran during planning. |
| 2026-12-01 | Codex | Completed p2 task 01. The seed test failed on the missing profile before the four JSON files were added. All four files matched the task specification exactly, and 49 Vitest tests and the repository check passed. |
| 2026-12-01 | Codex | Completed p2 task 02. The schema test failed on the missing module before implementation. All four schema tests passed after implementation, and the full suite passed 53 tests. The repository check passed and npm audit reported zero vulnerabilities. |
| 2026-12-01 | Antigravity (`gb-execute`) | Resumed from p2 task 03 through p5 task NN across p2 to p5 (including `p4/03` deviation resolution for `__NEXT_TRAILING_SLASH` in `vitest.config.mts`). All 31 tasks across `SPEC-001a` p1 to p5 completed and verified. |
| 2026-12-01 | Antigravity (`gb-verify`) | Independent acceptance and OWASP Top 10 audit returned `PASS` (`docs/plan-records/SPEC-001a-p5-site-plumbing-quality/security-audit.md`). Archived p1 to p5 plans, estimate, and plan audit into `docs/plan-records/`, logged `TODO-011` and `TODO-012`, marked `SPEC-001a` `COMPLETED`, and set `HANDOFF.md` to `IDLE`. |
