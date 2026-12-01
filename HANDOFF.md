# Project Handoff & Session State (`HANDOFF.md`)

> **Role & Purpose**: This document preserves cross-session continuity between human developers and autonomous AI agents.
> **Rule for Incoming Agents**: Always read this file at the start of a session to understand current status, what has been completed, in-flight work, and immediate next steps. Update this file before concluding your session.

---

## 1. Executive Summary & Progress

- **Project Status**: `PLANNING` <!-- INITIALIZED | SPEC_DRAFTING | PLANNING | EXECUTING | VERIFYING | IDLE -->
- **Last Updated**: 2026-12-01
- **Active Session Agent**: Developer + Claude Code (Spectre)
- **Progress Snapshot**: Bootstrap phases 0 to 3 are done and pushed to GitHub (`origin/main`, 2026-12-01). The Spectre session for SPEC-001 is done: SPEC-001a (site foundation + TODO-010) and SPEC-001b (CSP hashes, TODO-009) are APPROVED (Spectre audit PASSED, owner sign-off 2026-12-01), with decisions D17–D26. Planning SPEC-001a waits for two owner inputs.

### Milestone Checklist
- [x] Bootstrap phase 0: repository skeleton (2026-12-01)
- [x] Bootstrap phase 1: context and decisions (2026-12-01)
- [x] Bootstrap phase 2: gb-sdlc framework (2026-12-01)
- [x] Bootstrap phase 3: Next.js scaffold, toolchain, CI (2026-12-01)
- [x] Repository pushed to GitHub: https://github.com/riwjung/riw-portfolio (public, 2026-12-01)
- [x] `main` ruleset `main-protection` active: pull request required (0 approvals), required check `check-and-test`, force pushes and deletion blocked (2026-12-01)
- [x] Vercel project imported; the placeholder is live at https://riw-portfolio.vercel.app with all five security headers (checked with `curl -I` on 2026-12-01)
- [ ] SPEC-001a: site foundation (i18n routing, layout, design tokens and fonts, content schemas, `/` redirect, wider public-safe guard)
- [ ] SPEC-001b: CSP hashes (TODO-009)
- [ ] SPEC-002: pages and real content (home, about, projects, case studies)
- [ ] Deploy to Vercel (owner steps in `docs/deployment.md`)

---

## 2. What We Have in Current (Current State)

- **Working Components**:
  - `docs/context/`: overview, current state, architecture (proposal), content model, roadmap, open decisions, glossary
  - `docs/decisions/`: D01–D26
  - `docs/specs/`: SPEC-001a and SPEC-001b (APPROVED), `OUT_OF_SCOPE.md`
  - `.gb-sdlc/`, `.claude/skills/gb-*`: copied from MaeMorKratai `backend/` on 2026-12-01; project wording adjusted in the three skill wrappers and in `GEMINI.md` section 0
  - Next.js scaffold: placeholder page, static export to `out/`, `vercel.json` security headers (also applied to the local E2E server), public-safe guard, CI workflow
  - `docs/knowledges/code-standards.md` and `docs/architectures/tech-stack.md`: the toolchain is in place; plans must not re-bootstrap it
- **Architecture & Tech Stack**:
  - Core Stack: Next.js (App Router, static export), TypeScript strict, Tailwind CSS v4, Biome, Vitest, Playwright, Node.js 26
  - Database / Storage: none; content is JSON in the repo (D01)
- **Verification Status**:
  - Tests: `Passing (15 Vitest tests, 1 Playwright test) on 2026-12-01, Node v26.14.0`; `npm audit --audit-level=high`: 0 vulnerabilities
  - Security Audit: `Pending`

---

## 3. Active In-Flight Work

- **Active Spec**: `docs/specs/SPEC-001a-site-foundation.md` (`APPROVED`, complexity `complex`) and `docs/specs/SPEC-001b-csp-hashes.md` (`APPROVED`, complexity `standard`; runs after SPEC-001a). Research notes: `docs/researches/2026-12-01-*`.
- **Active Plan**: None.
- **Current Task In-Flight**: None
- **Active Battleground**: None

---

## 4. Leftovers, Blockers & Next Steps

### Immediate Next Steps (For Next Agent / Developer)
1. [ ] Owner inputs for SPEC-001a (its Appendix E), needed before planning: the path of the web CV without the home address (D20), and the MaeMorKratai start month (`YYYY-MM`; the project is ongoing, D26).
2. [ ] Then run the planning flow for SPEC-001a: `/gb-plan docs/specs/SPEC-001a-site-foundation.md` (plan estimator, parallel planners, plan auditor) into `docs/plans/`. SPEC-001b is planned after SPEC-001a is verified.
3. [ ] Owner: add `e2e` to the required status checks of the `main-protection` ruleset (only `check-and-test` is required as of 2026-12-01). Turn off the Vercel Toolbar for previews if not done (docs/deployment.md step 3).
4. [ ] Owner answers the open items in docs/context/08-open-decisions.md before SPEC-002.

### Leftovers & Technical Nuances
- **Leftover Tasks**: the open items in `docs/context/08-open-decisions.md`.
- **Known Blockers / Warnings**: The repo is public (D03): never copy files from PortfolioWeb\Resume\ except the CV PDF and the portrait. Local Node.js 26 comes from nvm-windows (`C:\nvm4w\nodejs`); a shell or editor opened before the install may still resolve Node.js 22, so check `node -v` first. `main` is protected: work on a branch and merge through a pull request; this machine has no `gh` CLI, so pull requests are opened in the GitHub web UI. Commits use the repo-local `user.email` `sawettachatsuthum@gmail.com`; on any other machine, set it before the first commit. Strip metadata before committing binaries: the CV PDF in SPEC-001a (D20), the portrait in SPEC-002.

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
