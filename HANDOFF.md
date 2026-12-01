# Project Handoff & Session State (`HANDOFF.md`)

> **Role & Purpose**: This document preserves cross-session continuity between human developers and autonomous AI agents.
> **Rule for Incoming Agents**: Always read this file at the start of a session to understand current status, what has been completed, in-flight work, and immediate next steps. Update this file before concluding your session.

---

## 1. Executive Summary & Progress

- **Project Status**: `INITIALIZED` <!-- INITIALIZED | SPEC_DRAFTING | PLANNING | EXECUTING | VERIFYING | IDLE -->
- **Last Updated**: 2026-12-01
- **Active Session Agent**: Developer + Claude Code (bootstrap)
- **Progress Snapshot**: Bootstrap phases 0 to 3 are done. The Next.js scaffold builds as a static export, and check, unit tests and E2E pass. The next step is the Spectre session for SPEC-001.

### Milestone Checklist
- [x] Bootstrap phase 0: repository skeleton (2026-12-01)
- [x] Bootstrap phase 1: context and decisions (2026-12-01)
- [x] Bootstrap phase 2: gb-sdlc framework (2026-12-01)
- [x] Bootstrap phase 3: Next.js scaffold, toolchain, CI (2026-12-01)
- [ ] SPEC-001: site foundation (i18n routing, layout, design tokens and fonts, content schemas, `/` redirect)
- [ ] SPEC-002: pages and real content (home, about, projects, case studies)
- [ ] Deploy to Vercel (owner steps in `docs/deployment.md`)

---

## 2. What We Have in Current (Current State)

- **Working Components**:
  - `docs/context/`: overview, current state, architecture (proposal), content model, roadmap, open decisions, glossary
  - `docs/decisions/`: D01–D16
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

- **Active Spec**: None
- **Active Plan**: None. The bootstrap follows `docs/reference/2026-12-01-portfolio-bootstrap-phases-0-3.md`.
- **Current Task In-Flight**: None
- **Active Battleground**: None

---

## 4. Leftovers, Blockers & Next Steps

### Immediate Next Steps (For Next Agent / Developer)
1. [ ] Spectre session with the owner for SPEC-001 site foundation (workflow 01). Include TODO-009 (CSP hashes) in its research step and consider TODO-010 (wider public-safe guard).
2. [ ] Owner answers the open items in docs/context/08-open-decisions.md before SPEC-002.

### Leftovers & Technical Nuances
- **Leftover Tasks**: the open items in `docs/context/08-open-decisions.md`.
- **Known Blockers / Warnings**: The repo is public (D03): never copy files from PortfolioWeb\Resume\ except the CV PDF and the portrait. Local Node.js 26 comes from nvm-windows (`C:\nvm4w\nodejs`); a shell or editor opened before the install may still resolve Node.js 22, so check `node -v` first. Commits use the repo-local `user.email` `sawettachatsuthum@gmail.com`; on any other machine, set it before the first commit. SPEC-002: strip metadata from the CV PDF and the portrait before committing them (TODO-010).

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
