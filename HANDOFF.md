# Project Handoff & Session State (`HANDOFF.md`)

> **Role & Purpose**: This document preserves cross-session continuity between human developers and autonomous AI agents.
> **Rule for Incoming Agents**: Always read this file at the start of a session to understand current status, what has been completed, in-flight work, and immediate next steps. Update this file before concluding your session.

---

## 1. Executive Summary & Progress

- **Project Status**: `INITIALIZED` <!-- INITIALIZED | SPEC_DRAFTING | PLANNING | EXECUTING | VERIFYING | IDLE -->
- **Last Updated**: 2026-12-01
- **Active Session Agent**: Developer + Claude Code (bootstrap)
- **Progress Snapshot**: Bootstrap phases 0 to 2 are done: repository skeleton, project context, decisions D01–D16 and the gb-sdlc framework. Phase 3 (Next.js scaffold) is next.

### Milestone Checklist
- [x] Bootstrap phase 0: repository skeleton (2026-12-01)
- [x] Bootstrap phase 1: context and decisions (2026-12-01)
- [x] Bootstrap phase 2: gb-sdlc framework (2026-12-01)
- [ ] Bootstrap phase 3: Next.js scaffold, toolchain, CI
- [ ] SPEC-001: site foundation (i18n routing, layout, design tokens and fonts, content schemas, `/` redirect)
- [ ] SPEC-002: pages and real content (home, about, projects, case studies)
- [ ] Deploy to Vercel (owner steps in `docs/deployment.md`)

---

## 2. What We Have in Current (Current State)

- **Working Components**:
  - `docs/context/`: overview, current state, architecture (proposal), content model, roadmap, open decisions, glossary
  - `docs/decisions/`: D01–D16
  - `.gb-sdlc/`, `.claude/skills/gb-*`: copied from MaeMorKratai `backend/` on 2026-12-01; project wording adjusted in the three skill wrappers and in `GEMINI.md` section 0
- **Architecture & Tech Stack**:
  - Core Stack: Next.js (App Router, static export), TypeScript strict, Tailwind CSS v4, Biome, Vitest, Playwright, Node.js 26
  - Database / Storage: none; content is JSON in the repo (D01)
- **Verification Status**:
  - Tests: `Pending` (no app yet)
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
1. [ ] Owner step: install Node.js 26 (bootstrap plan, Task 3.1).
2. [ ] Bootstrap phase 3: scaffold the Next.js app (bootstrap plan, Tasks 3.2–3.10).
3. [ ] Spectre session with the owner for `SPEC-001` site foundation (workflow 01).

### Leftovers & Technical Nuances
- **Leftover Tasks**: the open items in `docs/context/08-open-decisions.md`.
- **Known Blockers / Warnings**: this machine has Node.js 22.23.5 and the project pins Node.js 26 (D07). The repo is public (D03): never copy files from `PortfolioWeb\Resume\` except the CV PDF and the portrait.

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
