# Project Handoff & Session State (`HANDOFF.md`)

> **Role & Purpose**: This document preserves cross-session continuity between human developers and autonomous AI agents.
> **Rule for Incoming Agents**: Always read this file at the start of a session to understand current status, what has been completed, in-flight work, and immediate next steps. Update this file before concluding your session.

---

## 1. Executive Summary & Progress

- **Project Status**: `IDLE` <!-- INITIALIZED | SPEC_DRAFTING | PLANNING | EXECUTING | VERIFYING | IDLE -->
- **Last Updated**: 2026-12-04
- **Active Session Agent**: Claude Code
- **Progress Snapshot**: SPEC-001a was merged in PR #2. SPEC-001b passed all eight acceptance criteria and the OWASP review on the feature branch. Its draft pull request is open for owner review. [PR #3](https://github.com/riwjung/riw-portfolio/pull/3) · [CI run](https://github.com/riwjung/riw-portfolio/actions/runs/46677435638)

### Milestone Checklist
- [x] Bootstrap phase 0: repository skeleton (2026-12-01)
- [x] Bootstrap phase 1: context and decisions (2026-12-01)
- [x] Bootstrap phase 2: gb-sdlc framework (2026-12-01)
- [x] Bootstrap phase 3: Next.js scaffold, toolchain, CI (2026-12-01)
- [x] Repository pushed to GitHub: https://github.com/riwjung/riw-portfolio (public, 2026-12-01)
- [x] `main` ruleset `main-protection` active: pull request required (0 approvals), required check `check-and-test`, force pushes and deletion blocked (2026-12-01)
- [x] Vercel project imported; the placeholder is live at https://riw-portfolio.vercel.app with all five security headers (checked with `curl -I` on 2026-12-01)
- [x] SPEC-001a: site foundation (i18n routing, layout, design tokens and fonts, content schemas, `/` redirect, wider public-safe guard) (verified 2026-12-01)
- [x] SPEC-001b: per-page script CSP hashes (TODO-009), verified 2026-12-01
- [ ] SPEC-002: pages and real content (home, about, projects, case studies), built directly per [D29](docs/decisions/D29.md) on `feat/spec-002-pages`; waiting for the owner's copy review and the pull request
- [ ] Deploy to Vercel (owner steps in `docs/deployment.md`)

---

## 2. What We Have in Current (Current State)

- **Working Components**:
  - `docs/context/`: overview, current state, architecture (proposal), content model, roadmap, open decisions, glossary
  - `docs/decisions/`: D01–D28
  - `docs/specs/`: `SPEC-001a` and `SPEC-001b` (`COMPLETED`), `OUT_OF_SCOPE.md`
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
  - `scripts/add-csp-hashes.ts` uses `parse5@8.1.1` to insert a script policy into each exported HTML page. Five unit fixtures cover source preservation, independent hashing, and validation failures.
  - `docs/knowledges/code-standards.md` and `docs/architectures/tech-stack.md`: the toolchain is in place; plans must not re-bootstrap it
  - The production build runs the CSP CLI after Next.js. The CLI publishes the byte-for-byte dotted segment files required by Windows exports. Build-output tests independently recompute the inline script hashes for every page.
  - `e2e/smoke.spec.ts` checks four routes under the production CSP, hydrated contact links, same-document About navigation and an enforced CSP violation for a new inline script.
  - The script CSP guide, code standards, tech stack, D09 and TODO-009 document the production build and response policies.
- **Architecture & Tech Stack**:
  - Core Stack: Next.js (App Router, static export), TypeScript strict, Tailwind CSS v4, Biome, Vitest, Playwright, Node.js 26
  - Database / Storage: none; content is JSON in the repo (D01)
- **Verification Status**:
  - SPEC-001b Task 01 passed all five fixture cases and 139 unit tests across 22 files on Node.js 26.14.0. `npm ci`, `npm run check` and `git diff --check` exited zero.
  - SPEC-001b Task 02 passed all 13 focused unit tests and all 14 build-output tests. The Windows build hashed 12 HTML files and copied 10 dotted segments. The repository check and Git whitespace check passed.
  - SPEC-001b Task 03 verified AC2 and AC3 on Windows with Node.js 26.14.0. The raw export preserved the document during About navigation and returned five prefetch HTTP 404s. Publishing the dotted segment files without the meta CSP allowed the test script to set `data-csp-canary`. Both controls failed as expected. The production build hashed 12 HTML files and copied 10 dotted segments. All 36 Chromium tests passed, including the six smoke cases. `npm run check` and `git diff --check` exited zero.
  - SPEC-001b Task NN passed all eight local commands on Node.js 26.14.0 and npm 11.21.3. `npm ci` audited 202 packages. `npm run check` passed with 27 informational Biome diagnostics. `npm test` passed 146 unit tests across 24 files. `npm run build` hashed 12 HTML files and copied 10 dotted segments. `npm run test:build` passed 14 tests across 4 files. `npm audit --audit-level=high` found zero vulnerabilities. `npm run e2e:local` passed 36 Chromium tests. `git diff --check` passed.
  - SPEC-001b independent verification passed 146 unit tests, 14 build-output tests and 36 Chromium tests. The build hashed 12 pages and published 10 dotted payloads. The dependency audit found zero vulnerabilities. Removing one generated CSP policy made the focused build test fail as expected. The original file was restored and the test passed. [Security and verification audit](docs/plan-records/SPEC-001b-p1-csp-hashes/security-audit.md)
  - SPEC-001a baseline tests: `Passing (134 Vitest unit tests across 21 files, 12 build-output tests across 3 files, 31 Playwright Chromium tests) on 2026-12-01, Node v26.14.0`. Independent `gb-verify` ran `npm ci` (202 packages, 0 vulnerabilities), `npm run check`, `npm run build` (14 static pages exported to `out/`), `npm run test:build`, `npm run e2e:local`, `npm audit --audit-level=high` (0 vulnerabilities), `qpdf --check public/cv/Sawettachat_Suthum_CV.pdf`, and `git diff --check` with exit 0. Mobile Lighthouse 13.6.0 on local `out/`: `/en/` and `/th/projects/maemorkratai-tarot/` both scored Performance 100, Accessibility 100, Best Practices 96, SEO 100 (local context; `TODO-012` tracks the Windows `next` static-export prefetch 404).
  - Security Audit: `PASSED (SPEC-001a OWASP Top 10 A01-A10; report in docs/plan-records/SPEC-001a-p5-site-plumbing-quality/security-audit.md)`

---

## 3. Active In-Flight Work

- **Active Spec**: None. SPEC-001b is complete on its feature branch.
- **Active Plan**: None. [Verified SPEC-001b plan](docs/plan-records/SPEC-001b-p1-csp-hashes/00_OVERVIEW.md) · [Estimate](docs/plan-records/SPEC-001b-csp-hashes-ESTIMATE.md) · [Plan audit](docs/plan-records/SPEC-001b-csp-hashes-PLAN-AUDIT.md)
- **Current Task In-Flight**: Owner review of draft PR #3 (SPEC-001b), then the SPEC-002 pages on `feat/spec-002-pages` (branched from PR #3, D29).
- **Active Battleground**: None

---

## 4. Leftovers, Blockers & Next Steps

### Immediate Next Steps (For Next Agent / Developer)
1. [x] Complete independent local acceptance and OWASP Top 10 review of SPEC-001b.
2. [ ] Review the draft PR before merging. Both required SPEC-001b CI jobs passed on the implementation commit. [Draft PR #3](https://github.com/riwjung/riw-portfolio/pull/3)
3. [ ] On the deployed Vercel preview or production URL, check that `/` and `/en` return HTTP 308 to `/en/` with all five headers (`curl -I`), run mobile Lighthouse on `/en/` and `/th/projects/maemorkratai-tarot/` verifying SEO at least 90, and run the owner phone/Safari/Firefox check in `docs/deployment.md`.
4. [ ] Owner adds `e2e` to the required checks on `main-protection`, turns off the Vercel Toolbar for previews if needed, and resolves the SPEC-002 decisions in `docs/context/08-open-decisions.md`.
5. [ ] Merge PR #3 first, then open the SPEC-002 pull request from `feat/spec-002-pages`. Before merging it, the owner reviews all EN and TH copy in `content/` on the Vercel preview, and supplies the tech stack of the work projects if wanted.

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
| 2026-12-01 | Codex Plan Auditor | Audited all four SPEC-001b tasks and issued `ALIGNED` after a Windows rehearsal in a temporary checkout. Task 01 is ready and AC8 awaits the implementation PR. |
| 2026-12-01 | Codex Executor | Completed SPEC-001b Task 01. The fixture suite first failed on the missing module. After implementation, all five fixtures and 139 unit tests passed, along with the repository check. |
| 2026-12-01 | Codex Executor | Completed SPEC-001b Task 02. The baseline tests confirmed the missing segment module, build wiring, meta policies, and dotted payload. After implementation, 13 focused unit tests and 14 build-output tests passed. The build hashed 12 HTML pages and copied 10 dotted payloads. |
| 2026-12-01 | Codex Executor | Completed SPEC-001b Task 03. Both controls failed as expected. The production build passed all 36 Chromium tests, the repository check and the Git whitespace check. |
| 2026-12-01 | Codex Executor | Completed SPEC-001b Task NN. All local commands passed and the plan moved to independent verification. AC8 awaits the implementation PR checks. |
| 2026-12-01 | Codex Verifier | Independently verified SPEC-001b AC1–AC7 and completed the local OWASP Top 10 review. AC8 awaits both implementation PR checks. |
| 2026-12-01 | Codex | Opened draft PR #3. Both GitHub Actions jobs passed for `0d75348`. Recorded AC8, archived the verified plan and marked SPEC-001b complete. |
| 2026-12-01 | Owner + Claude Code | Owner chose to build SPEC-002 directly (D29). Home, About, Projects (filter) and case-study pages; 16 projects, profile page fields, experience, education, skills; portrait without metadata; collection-rule tests. Check, 151 unit tests, 14 build-output tests and 41 E2E tests passed. |
| 2026-12-04 | Owner + Claude Code | Document Creation media on `feat/document-creation-media` (from `main` at `cec8f0f`): six redacted real production screenshots replace the synthetic `02`-`06` set; the architecture diagram fills the diagram slot under a new optional localized `diagramTitle` (default "Use Case Diagram"); the AI workflow diagram joins the gallery; a 75 s silent 720p overview (1.8 MB, EN/TH VTT) replaces `01-platform-preview.mp4`. Capture, diagram and video sources stay private in `../media-kit/`. Check, 165 unit, 14 build-output and 43 E2E tests passed. Merged to `main` as PR #7 (`e1e8938`). |
| 2026-12-04 | Owner + Claude Code | RFID garment tracking media on `feat/rfid-garment-tracking-media` (from `main` at `e1e8938`): nine new gallery images replace `04-batch-scan-summary.jpg` (the laundry-room photo, five redacted work-instruction screens, two demo-build captures with synthetic data and a simulated reader, and the service-flow diagram); the architecture diagram fills the diagram slot as "System Architecture"; a 75 s silent 720p overview (1.8 MB, EN/TH VTT) is added. Capture, diagram and video sources, and the internal manual, stay private in `../media-kit/`. Check, 165 unit, 14 build-output and 44 E2E tests passed. Merged to `main` as PR #8 (`5beaab5`). |
| 2026-12-04 | Owner + Claude Code | PDM AI chatbot media on `feat/pdm-ai-chatbot-media` (from `main` at `5beaab5`): the project has no website, so the media is drawn from the owner's fact sheet with sample data only. The approval-flow diagram fills the diagram slot as "Approval Flow"; a 75 s silent 720p overview (1.8 MB, EN/TH VTT) walks the six approval steps, the diagram, the tested guards, the proof-of-concept results on the PDM test server and the four-phase plan. Diagram and video sources stay private in `../media-kit/`. Check, 165 unit, 14 build-output and 45 E2E tests passed. Merged to `main` as PR #9 (`d03694a`). |
| 2026-12-04 | Owner + Claude Code | Project gallery slideshow on `feat/project-gallery-carousel` (from `main` at `5beaab5`), built directly per D29. From the `lg` breakpoint the case-study screenshots show one large slide at a time with a thumbnail strip, previous and next buttons, a counter and a pause button. The slides advance every 7 s and wait while the slide or the thumbnail strip is hovered, while focus is inside the gallery and while it is off screen. Pointing at a thumbnail with a mouse shows that slide (touch is not treated as hover). They start paused under reduced motion. Arrow keys also change slides. Below `lg`, and on single-image pages, the stacked layout is unchanged. The same figures change layout through CSS, so no image is rendered twice. Seven new dictionary keys cover the controls in English and Thai. Check, 175 unit, 14 build-output and 48 E2E tests passed. Merged to `main` as PR #10 (`ceb1529`). |
| 2026-12-04 | Owner + Claude Code | Removed three work projects on `chore/remove-three-projects` (from `main` at `5beaab5`), per D30: `ai-inspection-sheet-update`, `quality-bi-reports` and `pdm-workflow-improvements`, with the `quality-bi-reports` images. The stats strip keeps 21 delivered items and ~6.7M THB; the collection-rule tests now pin those totals and keep the listed projects within them. 13 projects remain (9 work). Check, 165 unit, 14 build-output and 44 E2E tests passed. Merged to `main` as PR #11 (`5029baf`). |
| 2026-12-04 | Owner + Claude Code | Change-management portal media on `feat/change-management-media` (from `main` at `5beaab5`): ten screenshots from a private demo build with sample data replace `01.jpg` and `02.jpg` (the authenticator QR and its setup key are blurred); the customer approval flow fills the diagram slot as "Customer Approval Flow"; a 75 s silent 720p overview (1.9 MB, EN/TH VTT) is added; `tech` is filled (Next.js, React, TypeScript, Ant Design, ASP.NET Core, SQL Server). Capture, diagram and video sources, and the demo copy of the app, stay private in `../media-kit/`; the production repository and data were not touched. After merging `main` (PRs #9-#11): check, 175 unit, 14 build-output and 50 E2E tests passed. Merged to `main` as PR #12 (`ed0f621`). |
| 2026-12-07 | Owner + Claude Code | Owner's local edits from 2026-12-03 brought onto `main` on `chore/refresh-xray-network-cv` (from `main` at `ed0f621`). X-ray portal: the owner's re-certification e-learning flowchart fills the diagram slot as "Re-certification E-learning Flow" with an EN/TH description; the gallery gains the OSL film badge flow and the before/after slide, whose scanned dosimeter shipping list (employee names) is blurred; `upload-476809d8` is hidden because it repeats `Picture9.png`; `Picture11.png` and `upload-523d063d` repeat the diagram and the slide and are left out. Network internship: the owner's thumbnail and hero choices, two access-point photos and EN/TH captions for all six images. CV PDF: the portfolio link now points to `/en/` (PDF metadata stays empty). The medication-dispensing-app thumbnail and hero choices move to the medication media branch. Check, 175 unit, 14 build-output and 50 E2E tests passed. Merged to `main` as PR #13 (`4daf065`). |
| 2026-12-07 | Owner + Claude Code | Medication Dispensing Assistant media on `feat/medication-media` (from `main` at `ed0f621`), built from the graduation report. Nine screens from the report (test data, cropped below the browser bar) replace the low-resolution uploads; the owner's group photo is the thumbnail and the medicine sheet is the hero. The ward medication round fills the diagram slot as "Ward Medication Round"; a 72 s silent 720p overview (1.8 MB, EN/TH VTT) is added; custom sections cover the usability test with ten nurses and the two-person team. Owner decisions: name Sansai Hospital and keep its logo, credit Praecheen Nonsee by name, show the test results. The single-image gallery E2E test now uses `spare-part-online`. Diagram and video sources and the report extracts stay private in `../media-kit/`. After merging `main` (PR #13): check, 175 unit, 14 build-output and 51 E2E tests passed. Merged to `main` as PR #14 (`11bcf0a`). |
| 2026-12-07 | Owner + Claude Code | Spare Part Online media on `feat/spare-part-media` (from `main` at `11bcf0a`), built from the owner's user manual, project note and SQL job scripts. The manual's screenshots are not used, because they show real staff names, employee numbers, part codes and phone extensions. Screens come from a private demo copy of the app, copied without `.env*` files, the manual or its screenshots and running on fictional fixtures (DEMO OWNER, employee numbers 900101-900105, DM-* parts in plants PL01/PL02; no backend; every non-local request blocked; internal host fallbacks, the upload reference code, the staff contact footer, the developer credit line and the default-password hint removed; price columns hidden). The gallery gains seven demo screens (parts list, part history with the owner change, the Day 351 review e-mail as a template preview rebuilt from the SQL job, owner review, confirmation, owner details, admin close); the existing infographic stays the thumbnail and the parts list becomes the hero. The yearly review cycle fills the diagram slot as "The Yearly Review Cycle"; a 76 s silent 720p overview (EN/TH VTT) is added; `tech` adds Ant Design, MUI Data Grid and Tailwind CSS. No project has a single gallery image any more, so the single-image desktop layout check moves from E2E to the gallery unit test, and a spare-part media E2E test takes its place. Capture, diagram and video sources and the demo copy stay private in `../media-kit/`; the app's repository was not changed. Check, 175 unit, 14 build-output and 51 E2E tests passed. The owner approved the video and asked to merge; the impact estimate, the escalation wording, the credits and the app logos stay as built. Merged to `main` as PR #15 (`a3007ee`). |
| 2026-12-07 | Owner + Claude Code | E-Learning Center media on `feat/elearning-media` (from `main` at `11bcf0a`), captured from a private demo copy of the app running on fictional fixtures (no backend; every non-local request blocked; an internal PDF name and upload path in the demo were swapped for a fictional slide deck). The gallery gains the overview infographic and ten demo screens (catalogue, course page, PDF lesson, timed exam, result, admin dashboard, course editor, lesson builder, exam policy, assignments); the 66 px logo `upload-5e6412f0` is hidden; the illustration stays the thumbnail and the course catalogue becomes the hero. The learner exam flow fills the diagram slot as "Learner Exam Flow"; a 76 s silent 720p overview (1.9 MB, EN/TH VTT) is added; `tech` is filled (Next.js, React, TypeScript, Ant Design, Tailwind CSS, ASP.NET Core, SQL Server). Owner decisions: demo copy with sample data, the exam-flow diagram, keep and show the phase 2 claims (five courses, per-course owners and admins, secured exam-history search, email escalation) and the estimated ~23K THB a year. The content-page banner (a site photo) and the course-creator guide image are left out. Capture, diagram and video sources and the demo copy stay private in `../media-kit/`. The owner approved the video. After rebasing onto `main` (PR #15): check, 175 unit, 14 build-output and 52 E2E tests passed. Merged to `main` as PR #16 (`f2480d0`). |
| 2026-12-07 | Owner + Claude Code | Event E-Coupon media on `feat/e-coupon-media` (from `main` at `11bcf0a`). The project now covers all five events the app served from 2024 to 2026: Neon & Foam Party (Songkran 2024), Sexy On the Beach (Songkran 2025), Family Day 2025, and the Lanna Songkran and rock party themes in 2026; the coupon rule went from three 100 THB category wallets to one 200 THB wallet (Family Day) to daily and monthly allowances by category. The owner confirmed the 60,000 THB/yr saving and allowed frames from the four how-to clips; nine sign-in, balance and receipt screens were cropped from clips 1-3 below the browser address bar (no internal address), with the one visible employee number painted over; no QR code, history table, poster, people photo or clip 4 frame is used, and the coworker in clip 4 is not credited. The 2026 screens come from two private demo copies of the app (the current rock theme and the Lanna snapshot at `fff8e7d`), copied without `.env*` files and running on fictional fixtures (no backend; every non-local request blocked; the credits footer removed). The gallery gains an overview infographic, eight demo screens (rock sign-in, amount, confirm, receipt after the split, live shop history, shop totals, Lanna payment and receipt) and four event boards from the clips (five events at a glance, Neon & Foam 2024, On the Beach 2025, Family Day 2025); an "Events" section lists the five events and their rules; the rock poster stays the thumbnail and the hero. How a payment is split fills the diagram slot as "How a Payment Is Split"; a 75 s silent 720p overview (EN/TH VTT) is added, with the five event themes in beat 5; `tech` is filled (React, TypeScript, Vite, Ant Design, Three.js, ASP.NET Core, SQL Server). Capture, diagram and video sources and the demo copies stay private in `../media-kit/`; the app's repository was not changed. The owner asked for push, PR and merge once the five events were in. After rebasing onto `main` (PR #16): check, 175 unit, 14 build-output and 53 E2E tests passed. |
