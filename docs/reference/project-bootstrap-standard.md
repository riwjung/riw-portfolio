# Project Bootstrap Standard (Next.js + Vercel + PostgreSQL, gb-sdlc workflow)

Version 1.0 · 2026-12-01 · Derived from the MaeMorKratai Center monorepo (`riwjung/MaeMorKrataiCenter`).

This file is the owner's standard for starting a new project. Drop it into a new, empty repository and tell the agent: "Read `PROJECT-BOOTSTRAP.md` and bootstrap the project." It describes the folder layout, the agent rules, the spec-driven workflow (gb-sdlc), the toolchain, CI and deployment.

The first project to use it is the owner's personal portfolio website. Portfolio-specific choices are marked **(portfolio)**; everything else applies to any project.

---

## 0. Instructions for the agent that ingests this file

1. Talk to the owner in **Thai**. Write code, comments, commit messages and docs in **English**. User-facing website copy follows decision `D-lang` (section 9).
2. **Zero assumptions.** Section 9 lists decisions that belong to the owner. Propose options with trade-offs (Security #1, Low Technical Debt #2, Fast Implementation #3), wait for an answer, then record it as a decision file. Never pick silently.
3. Bootstrap in the order of section 8. Stop at each **checkpoint** and show the owner what exists.
4. Do not write feature code before the backend's first spec is approved (section 6). The skeleton, configs, docs and toolchain are bootstrap work; product behaviour is spec work.
5. Never push, deploy, create cloud resources, or spend money without asking first. Commit only when the owner asks.
6. Library and platform facts in this file were current on 2026-12-01. Verify versions, CLI flags and hosting offers with a live search before relying on them (gb-sdlc Researcher rule), and record what you find in `docs/researches/`.
7. If the source repo `riwjung/MaeMorKrataiCenter` is available (local clone or GitHub access), copy the gb-sdlc framework files from `backend/.gb-sdlc/` and `backend/.claude/skills/gb-*` verbatim (section 5.1). If not, recreate them from section 5 and appendix A.

---

## 1. Principles

- **One repo, separate deployables.** Each top-level folder builds, tests and deploys on its own. Folders never import code from each other.
- **Contracts are the only meeting point.** Frontend and backend talk through OpenAPI files in `docs/api/`. A contract change lands in the same pull request as the code that implements it, or before it. The contract is the source of truth.
- **Spec before code.** Backend work goes through gb-sdlc: spec, decisions, plans with full code, test-first execution, verification with an OWASP Top 10 audit.
- **One handoff file per workflow root.** `HANDOFF.md` says where things stand and what comes next; any session (human or agent) starts by reading it and ends by updating it.
- **Deferred ideas go to `TODO.md`, never into code.** In-code `// TODO` comments are banned.
- **One machine-enforced code standard** per language, one check command, no suppression comments.
- **Secrets never enter git.** `.env*` is ignored; `.env.example` with placeholders is committed.
- **Cloud and money actions are owner actions.** Scripts that change cloud state are marked `[CLOUD]` and confirm before running.

---

## 2. Target layout

```
<project>/
├── AGENTS.md                  # root agent instructions (section 3.1)
├── CLAUDE.md                  # one line: @AGENTS.md
├── README.md                  # what the repo is + the rules (section 3.2)
├── .gitignore
├── .github/
│   └── workflows/
│       ├── frontend-client-ci.yml
│       ├── frontend-admin-ci.yml   # when frontend-admin exists
│       └── backend-ci.yml
├── docs/                      # shared, English
│   ├── README.md              # index of this folder
│   ├── context/               # project context, numbered (section 4)
│   ├── api/
│   │   ├── client/openapi.yaml   # public API contract
│   │   └── admin/openapi.yaml    # admin API contract (when admin exists)
│   ├── decisions/             # cross-folder decisions only
│   └── reference/             # imported material, old-system notes, this standard
├── frontend-client/           # public site: Next.js, Vercel project #1
├── frontend-admin/            # back office: Next.js, Vercel project #2 (optional, D-admin)
└── backend/                   # API + PostgreSQL: Vercel project #3, gb-sdlc root
    ├── AGENTS.md  CLAUDE.md  GEMINI.md
    ├── HANDOFF.md  TODO.md  README.md
    ├── .gb-sdlc/              # framework: config, guardrails, agents, templates, workflows, skills
    ├── .claude/skills/        # gb-plan, gb-execute, gb-verify wrappers
    ├── docs/
    │   ├── specs/  decisions/  architectures/  knowledges/features/
    │   ├── researches/  battlegrounds/  plans/  plan-records/
    │   └── deployment.md
    ├── db/
    │   ├── migrations/        # SQL migrations, append-only
    │   └── seed/              # seed data (no real personal data)
    ├── scripts/               # smoke tests, local helpers
    └── src/                   # application code (shape decided in backend SPEC-001)
```

**(portfolio)** Suggested roles:

| Folder | Role |
|---|---|
| `frontend-client/` | The public portfolio: home, about, projects, project detail, contact. |
| `frontend-admin/` | Owner-only editor for projects, posts and profile. Optional for v1 (`D-admin`); until it exists, content can come from the seed or from files. |
| `backend/` | Public read API (projects, profile), contact-form endpoint, admin auth and admin write API. Owns the database schema and migrations. |

If the owner decides the portfolio is too small for a separate backend (`D-shape`), the fallback is a single Next.js app that reads Postgres directly. Then `backend/` disappears, the gb-sdlc root moves to the repo root, and `docs/api/` holds only external contracts. Record that choice; do not mix the two shapes.

---

## 3. Root files

### 3.1 `AGENTS.md` (root)

Keep it short and factual. Sections, in this order:

```markdown
# AGENTS.md

Instructions for AI coding agents (Codex, Claude Code, others) working in this repo.

## Talk to the user in Thai
The user (project owner, maintains every folder) prefers Thai in conversation. Code, comments, commit messages and docs are in English. User-facing copy on the website: <per D-lang>.

## What this repo is
<one paragraph> Remote: `<git remote>`, branch `main`.

| Folder | State |
|---|---|
| `frontend-client/` | <stack, host, current state> |
| `frontend-admin/` | <...> |
| `backend/` | <...> **Current state and next steps: `backend/HANDOFF.md`.** |
| `docs/` | Project context (English), API contracts. |

## Read before working
1. `README.md` for the rules
2. `docs/context/01-overview.md` to the last numbered file, plus `docs/context/glossary.md`
3. Frontend work: `<folder>/README.md` and `<folder>/AGENTS.md` (Next.js note: read `node_modules/next/dist/docs/` before using Next APIs)
4. Backend work: `backend/README.md`, `backend/HANDOFF.md`, `backend/TODO.md`, then `backend/CLAUDE.md` (gb-sdlc rules)

## Rules
- Frontend and backend talk only through contracts in `docs/api/`. Never import code across folders.
- Never commit secrets. `.env*` is ignored; commit `.env.example` with placeholders.
- Ask before pushing, deploying, or spending money on any paid service.
- Commit and push only when the user asks.

## <folder> commands
<one block per folder: install, dev (with port), typecheck, test, build, e2e>

## Open items
<short list of things in flight that are not obvious from HANDOFF files>
```

Ports: give each app a fixed port and write it down (for example `frontend-client` 3010, `frontend-admin` 3000, `backend` 8787), so CORS allow-lists and docs stay stable.

### 3.2 `README.md` (root)

What the project is, the folder table, and the rules:

- Frontend and backend talk only through the API contracts in `docs/api/`. Never import code across folders.
- A contract change goes in the same pull request as the code that implements it, or before it.
- Work on a branch and open a pull request into `main`. Pushing `main` deploys production.
- Never commit secrets. Commit `.env.example` with placeholder values instead.
- <project-specific data rules, e.g. never commit real customer data>

### 3.3 `CLAUDE.md`

At the root and in each folder that has an `AGENTS.md`: a single line `@AGENTS.md`, so Claude Code and other agents read the same file. In `backend/`, `CLAUDE.md` imports `GEMINI.md` instead (section 5.2).

### 3.4 `.gitignore` (root, plus per-folder where tools need it)

```
node_modules/
.next/
out/
.vercel/
coverage/
playwright-report/
test-results/
*.log
.env
.env.*
!.env.example
.DS_Store
```

---

## 4. `docs/context/` (project knowledge)

Numbered files, English, each with `Last reviewed: <date>` at the top. They are written with the owner in the first sessions and kept current. The MaeMorKratai set, adapted:

| File | Content |
|---|---|
| `01-overview.md` | What the product is, who it is for, goals confirmed by the owner, ownership table, reading order. |
| `02-current-state.md` | What is live, what is demo, what is missing. |
| `03-architecture.md` | Today vs target (mermaid diagrams). Mark the target as a proposal until specs make it real. |
| `04-data.md` | Entities, data sources, retention, what is personal data. |
| `05-<core-feature>.md` | The core product logic. **(portfolio)** `05-content-model.md`: projects, tags, media, profile, contact messages. |
| `06-admin.md` | Back-office needs and roles. |
| `07-roadmap.md` | Phases and milestones. |
| `08-open-decisions.md` | Questions still waiting for the owner. Remove an entry when it becomes a decision file. |
| `glossary.md` | Domain terms, IDs, Thai terms with their English names. |

**(portfolio)** `01-overview.md` should answer: audience (recruiters, clients, peers), the 3 to 5 things a visitor must be able to do, languages, how often content changes, what success looks like (contact messages, CV downloads).

---

## 5. gb-sdlc (the spec-driven workflow)

gb-sdlc lives in `backend/` (the folder with the most risk: data, auth, money). Frontend folders use a lighter version: one spec file per feature in `<folder>/docs/SPEC-<ID>-<name>.md` (for example `SPEC-FA01`), with the same EARS requirements and GIVEN-WHEN-THEN acceptance criteria, but no estimator, planners or auditor.

### 5.1 Framework files

Copy verbatim from the source repo when available:

```
backend/.gb-sdlc/
├── config.yaml
├── agents/       spectre.md researcher.md plan-estimator.md planner.md
│                 battleground-contender.md plan-auditor.md executor.md verifier.md
├── guardrails/   core-rules.md security-owasp.md architecture-principles.md
│                 testing-verification.md code-standards.md
├── templates/    spec.md decision.md research.md estimate.md 00_OVERVIEW.md task.md
│                 NN_DOCUMENTATION.md battleground.md plan-audit.md security-audit.md
│                 handoff.md todo.md OUT_OF_SCOPE.md code-standards.md
├── workflows/    01-spec-authoring.md 02-planning-battleground.md
│                 03-execution-deviation.md 04-verification-audit.md 05-session-handoff.md
└── skills/deslop/SKILL.md
backend/.claude/skills/gb-plan/SKILL.md
backend/.claude/skills/gb-execute/SKILL.md
backend/.claude/skills/gb-verify/SKILL.md
```

After copying, edit only project-specific parts: the project notes at the bottom of `CLAUDE.md`, the `skills.linked` list, and any wording that names the old project (MaeMorKratai, Rust, D1, Cloudflare, `make`). Keep the rule text itself unchanged.

If the source is not available, recreate the files from appendix A (templates) and from the rules below.

### 5.2 Entry files in `backend/`

- `GEMINI.md`: the master instructions (rules 1 to 14 below, the directory map, how to start a session). Shared by every agent.
- `CLAUDE.md`: `@GEMINI.md`, then Claude Code notes (read `HANDOFF.md` first; personas are presets in `.gb-sdlc/agents/`; planning, execution and verification go through the `gb-plan`, `gb-execute`, `gb-verify` skills), then project notes (owner, language, commands, `[CLOUD]` scripts, never-commit list).
- `AGENTS.md`: two lines pointing to `GEMINI.md`.
- **Scope isolation:** for any backend task, agents use only the files inside `backend/` plus `../docs/api/` and `../docs/context/`. Frontend agent files never apply to backend work, and the reverse.

### 5.3 The rules (summary of `guardrails/core-rules.md`)

1. **Developer Zone vs Factory Floor.** The owner and **Spectre** (spec co-author and auditor) write specs in `docs/specs/`; **Researcher** does live web research into `docs/researches/<YYYY-MM-DD>-<topic>.md`. After approval, the factory (estimator, planners, auditor, executors, verifier) runs on its own.
2. **Spectre's zero-assumption principle.** Spectre never chooses architecture, schema, auth flow or edge-case behaviour by itself. Every owner choice becomes `docs/decisions/DNN.md`, linked from the spec.
3. **5-phase spec loop:** understand → confirm ("Is this right?") → Socratic questions in batches of 2 to 4 (scope, actors and permissions, data and state, failure modes, non-functional, user journey) → options with trade-offs and decisions → draft spec.
4. **Spec format:** EARS requirements (ubiquitous, event-driven, state-driven, unwanted behaviour), GIVEN-WHEN-THEN acceptance criteria, in/out of scope.
5. **Approval gate:** a spec is approved only when both `spectre_audit: PASSED` (6 criteria: zero assumptions, edge cases, EARS, testable criteria, scope, OWASP) and the owner's `status: APPROVED` are in its front matter. When the owner says "approve", the agent must first say that Spectre has to audit the spec.
6. **Split specs** when a spec grows or spans subsystems (`SPEC-002` → `SPEC-002a`, `SPEC-002b`). Deferred items go to `docs/specs/OUT_OF_SCOPE.md` or `TODO.md`.
7. **Estimate, then plan in parallel, then audit.** The Plan Estimator writes `docs/plans/<spec>-ESTIMATE.md` (plan cut, dependencies, Shared Contract). One Planner per plan writes `docs/plans/<plan>/00_OVERVIEW.md`, `01_<TASK>.md` … `NN_DOCUMENTATION.md`. The Plan Auditor aligns everything and writes `docs/plans/<spec>-PLAN-AUDIT.md`. Execution starts only on verdict `ALIGNED`.
8. **Battleground** when several approaches exist: contenders argue, judged by Security #1, Low Technical Debt #2, Fast Implementation #3; saved to `docs/battlegrounds/<plan>/<task>/debate.md`.
9. **Full code in every task file.** No summaries, no placeholders.
10. **Executors apply, never improvise.** One fresh executor per task; it reads `00_OVERVIEW.md` first. Order inside a task: harness → failing tests (red) → implementation → passing tests (green) → standards check. On any conflict or failure: stop, spawn a resolution agent with the spec, decisions and overview; never guess. Record deviations in `HANDOFF.md`.
11. **Documentation task closes every plan:** `docs/knowledges/features/<feature>.md` and `docs/architectures/` are updated.
12. **Verification:** all acceptance criteria, all decisions, full test suite, standards check, OWASP A01 to A10. PASS → `security-audit.md`, move the plan folder to `docs/plan-records/`. FAIL → `failure-feedback.md`, back to planning.
13. **Model routing:** every spawned agent gets an explicit model and effort from `config.yaml` `models:`. Executors never run on the most expensive tier; a task too hard for the default executor is a plan defect and gets split.
14. **Token budget:** about 200k tokens per agent session, 300k is over. Near the limit an agent writes its state to the plan folder and `HANDOFF.md` and stops.

### 5.4 `config.yaml` values to set for this stack

```yaml
version: "1.3.0"
sdlc_model: "spec-driven-agentic"
paths:
  specs: "docs/specs"
  decisions: "docs/decisions"
  architectures: "docs/architectures"
  knowledges: "docs/knowledges"
  researches: "docs/researches"
  battlegrounds: "docs/battlegrounds"
  plans: "docs/plans"
  plan_records: "docs/plan-records"
  handoff: "HANDOFF.md"
  todo: "TODO.md"
  skills: ".gb-sdlc/skills"
priorities:
  1: "Security (OWASP Top 10 & defensive design)"
  2: "Low Technical Debt (Clean architecture, maintainability, modularity)"
  3: "Fast Implementation (Pragmatic execution, zero unnecessary bloat)"
models:
  scout:          { model: haiku,  effort: low }
  researcher:     { model: sonnet, effort: medium }
  plan_estimator: { model: sonnet, effort: medium }
  planner:        { model: sonnet, effort: high }   # complex -> opus/medium; extreme -> opus/high after the owner confirms
  battleground:   { model: sonnet, effort: medium }
  plan_auditor:   { model: sonnet, effort: high }
  executor:       { model: sonnet, effort: medium } # never opus
  verifier:       { model: sonnet, effort: high }
skills:
  built_in: [deslop]
  linked: []
plan_conventions:
  test_first_with_harness: true
  plan_audit_required: true
  estimate_before_planning: true
  overview_task: "00_OVERVIEW.md"
  documentation_task: "NN_DOCUMENTATION.md"
  full_code_required: true
  executor_assumptions_allowed: false
  single_task_per_executor: true
  read_overview_first: true
token_budget: { target: 200000, over: 300000 }
standards:
  typescript: "biome (lint+format) + tsc --strict"
```

### 5.5 Numbering

- Specs: `SPEC-001`, `SPEC-002a` … per gb-sdlc root. Frontend specs use a folder prefix (`SPEC-FC01` for frontend-client, `SPEC-FA01` for frontend-admin).
- Decisions: `D01`, `D02` … per gb-sdlc root. Cross-folder decisions go to the root `docs/decisions/`.
- Proto-specs: `TODO-001` … in `TODO.md`. Never reuse an ID.

### 5.6 `HANDOFF.md` and `TODO.md`

Create both from the templates on day one (status `INITIALIZED`). `HANDOFF.md` sections: 1 Executive summary and milestone checklist, 2 What we have (components, stack, verification status with test counts and dates), 3 Active in-flight work, 4 Leftovers, blockers and next steps (numbered, with "owner step" marked on anything that needs the owner), 5 Proto-specs pointer, 6 Reference pointers, 7 Session log (one dated row per meaningful session). Keep absolute dates, never "yesterday".

---

## 6. Stack standard

### 6.1 Defaults (confirm each in section 9 before use)

| Concern | Default | Notes |
|---|---|---|
| Runtime | Node.js current LTS, pinned in `package.json` `engines` and `.nvmrc` | Check the version Vercel supports. |
| Framework | Next.js (latest stable, App Router), React, TypeScript `strict` | Next.js 16 changed APIs: agents read `node_modules/next/dist/docs/` before using Next APIs. `next dev` may write a block into `AGENTS.md`; commit it. |
| Lint and format | Biome | One command: `npm run check` (`biome check . && tsc --noEmit`). No ESLint alongside it. |
| Unit tests | Node test runner or Vitest | Pick one per repo (`D-test`) and use it everywhere. |
| E2E | Playwright | Local run against local backend and database; never against production. |
| Database | PostgreSQL. Hosted: Neon through the Vercel Marketplace, or Supabase (`D-db`) | Vercel's own Postgres product moved to Neon; verify the current offer and free-tier limits. |
| Data access | Drizzle ORM with SQL migrations, or plain SQL with `postgres` driver (`D-orm`) | Migrations live in `backend/db/migrations/`, are append-only, and run by an explicit `[CLOUD]` script for remote databases. |
| Local database | Docker `postgres:<major>` container, or a Neon dev branch (`D-localdb`) | Tests that check SQL run against a real Postgres, never a mock (lesson from the D1 tests in the source repo). |
| Auth (admin) | Decided in the backend auth spec (`D-auth`) | Source-repo pattern: short-lived access token in memory, refresh token in an HttpOnly cookie with rotation and replay detection, RBAC, audit rows, rate-limited login. Do not invent a different one silently. |
| Validation | Schema validation at every API boundary (for example Zod) | Contract types generated from or checked against `docs/api/*/openapi.yaml`. |
| Hosting | Vercel, one project per deployable folder | Root Directory = the folder. Turn on "skip deployments when the root directory did not change". |
| Task runner | npm scripts in each folder | Cross-platform (the owner works on Windows and macOS; `make` is not installed on Windows by default). |

### 6.2 Standard npm scripts (every Next.js folder)

```json
{
  "scripts": {
    "dev": "next dev --hostname 127.0.0.1 --port <port>",
    "build": "next build",
    "start": "next start --port <port>",
    "typecheck": "tsc --noEmit",
    "lint": "biome check .",
    "format": "biome format --write .",
    "check": "biome check . && tsc --noEmit",
    "test": "<unit test command>",
    "e2e:local": "<playwright against local services>"
  }
}
```

Backend adds:

```json
{
  "scripts": {
    "db:up": "docker compose up -d db",
    "db:migrate:local": "<migrate against DATABASE_URL from .env.local>",
    "db:seed:local": "<seed local database>",
    "test:db": "<SQL tests against the local Postgres>",
    "smoke:local": "node scripts/smoke-local.mjs",
    "db:migrate:preview": "[CLOUD] node scripts/confirm.mjs preview && <migrate>",
    "db:migrate:prod": "[CLOUD] node scripts/confirm.mjs prod && <migrate>"
  }
}
```

Rules for scripts:
- A `[CLOUD]` script prints the target (account, project, database) and asks `y/N` before doing anything. Agents never run `[CLOUD]` scripts; they tell the owner the command.
- The README of each folder lists every script with one line each, and marks `[CLOUD]` ones.

### 6.3 Environments and secrets

| Environment | Frontend | Backend | Database |
|---|---|---|---|
| local | `npm run dev` | `npm run dev` on its fixed port | Docker Postgres or Neon dev branch |
| preview | Vercel preview per branch | Vercel preview per branch | Neon branch per preview, or one shared staging database (`D-envs`) |
| production | Vercel production from `main` | Vercel production from `main` | Production database, migrated only by the owner |

- Every folder commits `.env.example` with every variable and a placeholder. Real values live in `.env.local` (ignored) and in Vercel project settings.
- `NEXT_PUBLIC_*` variables are public by definition. Never put a secret in one.
- The frontend shows an environment badge (LOCAL / PREVIEW / PROD) on the admin app so the owner always knows which database they edit (pattern from `frontend-admin`).
- CORS: the backend has an explicit allow-list per environment, including the fixed local dev ports.

### 6.4 Security baseline (applies before any feature spec)

- Security headers on every app: CSP with the API origin in `connect-src`, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`; admin app also `noindex`.
- Request body size cap, rate limits on auth and on the contact form, a request id on every response, one error envelope shape (`{ "error": { "code", "message", "request_id" } }`), `Cache-Control: no-store` on errors and on anything authenticated.
- Parameterised SQL only. No string-built queries.
- Audit rows for every admin write (who, what, when; field names only, never secret values).
- **(portfolio)** Contact form: server-side validation, rate limit per IP, bot protection (`D-captcha`), no email address of the owner rendered in plain HTML if spam is a concern.

---

## 7. CI and repository settings

One workflow per folder, with path filters, `concurrency` cancelling older runs, `permissions: contents: read`, and `defaults.run.working-directory` set to the folder.

```yaml
name: backend-ci
on:
  pull_request:
    paths: ["backend/**", "docs/api/**", ".github/workflows/backend-ci.yml"]
  push:
    branches: [main]
    paths: ["backend/**", "docs/api/**", ".github/workflows/backend-ci.yml"]
concurrency:
  group: backend-ci-${{ github.ref }}
  cancel-in-progress: true
permissions:
  contents: read
defaults:
  run:
    working-directory: backend
jobs:
  check-and-test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: backend/.nvmrc, cache: npm, cache-dependency-path: backend/package-lock.json }
      - run: npm ci
      - run: npm run check
      - run: npm test
  db-tests:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    services:
      postgres:
        image: postgres:17
        env: { POSTGRES_PASSWORD: postgres, POSTGRES_DB: app_test }
        ports: ["5432:5432"]
        options: --health-cmd "pg_isready -U postgres" --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/app_test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: backend/.nvmrc, cache: npm, cache-dependency-path: backend/package-lock.json }
      - run: npm ci
      - run: npm run db:migrate:local
      - run: npm run test:db
```

Frontend workflows run `npm ci`, `npm run check`, `npm test`, `npm run build`.

Repository settings (owner steps):
- Branch ruleset on `main`: require the CI checks, block force pushes and deletion. On a GitHub Free account, rulesets only work on public repositories; a private repository needs GitHub Pro or a team plan for this.
- Path filters mean a PR that touches only one folder waits on checks that never run in other folders. Add a small always-run "skip" job per workflow, or require checks only for the folders that changed.
- Private repositories on the Free plan get a monthly Actions minutes quota. Keep the slow database tests in their own job and watch their duration.

---

## 8. Bootstrap sequence

Each phase ends with a checkpoint: show the owner what was created and wait.

### Phase 0: repository skeleton
1. `git init`, create the folders of section 2 (empty folders get a short `README.md`, not `.gitkeep`).
2. Write root `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore`, `docs/README.md`.
3. Copy this standard to `docs/reference/project-bootstrap-standard.md`.
4. **Checkpoint.**

### Phase 1: context and first decisions
1. Interview the owner (Spectre style, 2 to 4 questions per batch) and write `docs/context/01-overview.md`, `03-architecture.md` (target as proposal), `07-roadmap.md`, `08-open-decisions.md`, `glossary.md`.
2. Go through section 9 with the owner. Write each answer as a decision file: cross-folder ones in `docs/decisions/`, backend ones in `backend/docs/decisions/`.
3. **Checkpoint.**

### Phase 2: gb-sdlc in `backend/`
1. Copy or recreate the framework (section 5.1), write `GEMINI.md`, `CLAUDE.md`, `AGENTS.md`.
2. Create `HANDOFF.md` (status `INITIALIZED`), `TODO.md` (empty register), `docs/specs/OUT_OF_SCOPE.md`, and the empty `docs/*` folders with a one-line `README.md` each.
3. Set `config.yaml` (section 5.4).
4. **Checkpoint.**

### Phase 3: `frontend-client` scaffold
1. Run `npx create-next-app@latest frontend-client` with TypeScript, App Router and `src/`; check `--help` for the current flags. Choose no ESLint, then add Biome.
2. Add the scripts of section 6.2, `engines`, `.nvmrc`, `.env.example`, `README.md` (stack, path table, commands, deployment), `AGENTS.md` (Next.js docs note), `CLAUDE.md`.
3. Run `npm run check` and `npm run build`; both must pass.
4. **(portfolio)** Static pages only at this point (layout, home placeholder). Content and data fetching come through frontend specs after the backend contract exists.
5. **Checkpoint.**

### Phase 4: backend SPEC-001 (infrastructure scaffold) through gb-sdlc
Do not hand-write the backend. Run workflow 01 with the owner to write `backend/docs/specs/SPEC-001-infra-scaffold.md`. Typical scope, to be confirmed by the owner:
- project shape (Next.js route handlers only, `D-shape`), folder layout, error envelope, request id, CORS, body cap, security headers;
- database connection, migration tool, first migration (auth tables if admin is in scope), seed pipeline;
- `GET /health` (checks the database), `docs/api/client/openapi.yaml` v0.1.0;
- test harness: unit tests, SQL tests against a real Postgres, smoke script;
- CI workflow, `.env.example`, `docs/deployment.md`.

Then `gb-plan` → `gb-execute` → `gb-verify`. **Checkpoint** after each.

### Phase 5: first product spec
**(portfolio)** `SPEC-002`: content model and public read API (projects, profile), seed with sample content, contract v0.2.0. Then `SPEC-FC01` in `frontend-client/docs/`: pages that read the API, with a bundled-JSON fallback if the owner wants the site to survive an API outage (pattern from the source repo, `D-fallback`).

### Phase 6: deploy (owner steps, `[CLOUD]`)
Explain each step; the owner runs them.
1. Create the database (Neon via Vercel Marketplace or the chosen provider), one per environment per `D-envs`.
2. Create the Vercel projects, one per folder, Root Directory set, environment variables from `.env.example`.
3. Owner runs the remote migration and seed scripts.
4. Connect the custom domain if there is one.
5. Verify on a phone and on Safari: pages, API calls, CORS, cookies, headers. Record the check results with dates in `backend/HANDOFF.md`.

---

## 9. Decisions to take with the owner (never assume)

| ID | Question | Options to present |
|---|---|---|
| `D-shape` | Separate backend, or one Next.js app with direct database access? | Separate (this standard, contracts enforced) vs single app (less to run). |
| `D-admin` | Is `frontend-admin` part of v1? | Yes / later (content from seed or files until then). |
| `D-db` | Postgres provider | Neon via Vercel Marketplace / Supabase / other. Compare free tier, branching, region, backups. |
| `D-envs` | Environments | local + production / local + preview + production; database branch per preview or one staging database. |
| `D-localdb` | Local database | Docker Postgres / Neon dev branch. |
| `D-orm` | Data access | Drizzle / plain SQL with a driver / other. |
| `D-auth` | Admin authentication | Own auth per the source-repo pattern / a library (Auth.js or similar) / provider auth (Supabase Auth). |
| `D-test` | Unit test runner | Node test runner / Vitest. |
| `D-lang` | Website language | Thai / English / both (and how routes are named). |
| `D-media` | Images and files | Vercel Blob / provider storage / in-repo static files. |
| `D-captcha` | Contact-form bot protection | Cloudflare Turnstile / hCaptcha / honeypot plus rate limit only. |
| `D-fallback` | Bundled content fallback when the API is down | Yes / no. |
| `D-domain` | Custom domain | Name, registrar, when. |
| `D-repo` | Repository visibility | Public (free rulesets, unlimited Actions minutes) / private (needs a paid plan for rulesets). |

---

## 10. Working agreements (carry over unchanged)

- Start every session by reading the relevant `HANDOFF.md`; end it by updating it.
- Write absolute dates (`2026-12-01`), never relative ones.
- Record verification with numbers: test counts, durations, versions, deployment IDs.
- Keep docs short and factual; run the `deslop` rules on specs, docs and handoffs.
- Deferred work goes to `TODO.md` with "Why not now?" and graduation criteria.
- Paid services: check the price and get the owner's approval first. Generating content and publishing it are two separate approvals.
- When a step needs the owner (login, secrets, cloud, money), write it as an "owner step" with the exact command, and explain what it does.

---

## Appendix A: minimal templates (use only if the source framework is unavailable)

### A.1 Spec (`docs/specs/SPEC-NNN-<name>.md`)

```markdown
---
id: SPEC-NNN
title: "<Feature Name>"
status: DRAFT # DRAFT | SPECTRE_REVIEW | APPROVED | IMPLEMENTING | COMPLETED
spectre_audit: PENDING # PENDING | PASSED
complexity: standard # standard | complex | extreme (planner model only)
created_at: "<YYYY-MM-DD>"
updated_at: "<YYYY-MM-DD>"
parent_spec: ""
sub_specs: []
---

# Specification: <Feature Name>

## 1. Intent & High-Level Overview
## 2. Research & Spikes (Linked)
## 3. Key Decisions (Linked)
## 4. Behavioral Requirements (EARS Syntax)
- **UBIQUITOUS**: THE SYSTEM SHALL <behavior>
- **EVENT-DRIVEN**: WHEN <trigger> THE SYSTEM SHALL <response>
- **STATE-DRIVEN**: WHILE <state> THE SYSTEM SHALL <behavior>
- **UNWANTED BEHAVIOR**: IF <error condition> THE SYSTEM SHALL <mitigation>
## 5. Acceptance Criteria
- [ ] Scenario 1: GIVEN <state> WHEN <action> THEN <outcome>
## 6. Scope Boundaries
## 7. Spectre Auditor Review & Sign-Off Checklist
- [ ] Zero assumptions verified (all owner choices in docs/decisions/)
- [ ] Failure modes, timeouts, invalid input, concurrency, permissions probed
- [ ] EARS syntax
- [ ] Testable GIVEN-WHEN-THEN criteria
- [ ] Scope sharp; extras deferred to OUT_OF_SCOPE.md or TODO.md
- [ ] Security / OWASP pre-check
- Auditor sign-off: Spectre (PASSED on <date>)
- Human sign-off: <owner> (APPROVED on <date>)
```

### A.2 Decision (`docs/decisions/DNN.md`)

```markdown
# Decision DNN: <Title>
- **Date**: <YYYY-MM-DD>
- **Spec**: [SPEC-NNN](../specs/<file>.md)
- **Status**: APPROVED
## 1. Context & Problem Statement
## 2. Decision
## 3. Rationale
- **Security (#1)**:
- **Technical Debt (#2)**:
- **Speed (#3)**:
## 4. Consequences
```

### A.3 Plan overview (`docs/plans/<plan>/00_OVERVIEW.md`)

```markdown
# Plan 00: Overview & Task Manifest
- **Spec**: [SPEC-NNN](../../specs/<file>.md)
- **Created**: <YYYY-MM-DD>
- **Status**: IN_PROGRESS # IN_PROGRESS | VERIFYING | COMPLETED
## 1. Objective & Architecture Impact
## 2. Battleground Summary
## 3. Interface Ledger
| Task | Creates / modifies | Exports (name, signature) | Consumes (and where from) |
## 3b. Cross-Plan Assumptions
## 3c. Proto-Spec Candidates
## 4. Task Manifest
> One fresh executor per task; each reads this file first. Each line ends with `[model/effort]`.
- [ ] `01_<TASK>.md` — <description> `[sonnet/medium]`
- [ ] `NN_DOCUMENTATION.md` — feature docs + architectures `[sonnet/medium]`
```

### A.4 Task (`docs/plans/<plan>/NN_<TASK>.md`)

```markdown
---
model: sonnet  # haiku | sonnet, never opus
effort: medium # low | medium
reason: "<why this tier>"
---
# Task NN: <Name>
- Read 00_OVERVIEW.md first. Execute only this task. Apply the exact code; no improvising.
## 1. Action Items
## 2. Harness (exact code, or "none")
## 3. Tests (exact code, from the spec's GIVEN-WHEN-THEN, incl. failure and security cases)
## 4. Red — command, and the exact expected failure
## 5. Implementation (exact code, passes the linter)
## 6. Green + Standards Check — commands; all tests pass, `npm run check` clean
```

### A.5 Proto-spec entry (`TODO.md`)

```markdown
### [TODO-NNN] <Title>
- **Status**: `PROPOSED` <!-- PROPOSED | UNDER_REVIEW | GRADUATED_TO_SPEC | DISMISSED -->
- **Discovered On**: <YYYY-MM-DD>
- **Discovered By / During**: <who / plan / task>
- **Priority**: `P1` | `P2` | `P3`
- **Why Not Now?**:
- **Context & Problem Statement**:
- **Proto-Spec Sketch**:
- **Graduation Criteria**:
```
