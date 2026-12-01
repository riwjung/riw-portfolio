# Riw Portfolio Bootstrap (Phases 0–3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create the `riw-portfolio` repository from the owner's bootstrap standard: skeleton, project context, decision files, the gb-sdlc framework, and a Next.js static-export scaffold whose check, test, build and E2E commands all pass.

**Architecture:** One Next.js App Router app at the repo root, built with `output: "export"` and hosted on Vercel. The repo root is also the gb-sdlc root. This plan covers bootstrap Phases 0–3 of `project-bootstrap-standard.md`. Phases 4–6 (SPEC-001 site foundation, SPEC-002 pages and content, deploy) run through gb-sdlc with the owner afterwards and are not in this plan.

**Tech Stack:** Node.js 26 LTS, Next.js 16.4.x, React 19, TypeScript strict, Tailwind CSS v4, Biome 2, Vitest 5 + React Testing Library + jsdom, Playwright, `serve`, GitHub Actions (`actions/checkout@v7`, `actions/setup-node@v7`), Vercel.

**Source design:** `docs/reference/2026-12-01-portfolio-bootstrap-design.md` (approved 2026-12-01; the owner's workspace keeps the original at `docs/superpowers/specs/`).

---

## Ground rules for whoever executes this plan

- Talk to the owner in Thai. Every file is in English.
- **Commits happen only when the owner says so** (standard section 0.5). On 2026-12-01 the owner authorised one local commit at the end of each bootstrap phase (0, 1, 2, 3); nothing is pushed. Every commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never push, create a GitHub repo, create a Vercel project, install system software or spend money. Those are owner steps.
- The repo is **public** (D03). Never copy anything from `C:\Users\sawettachats\Desktop\PortfolioWeb\Resume\` into the repo, except the CV PDF and the portrait, and those only in SPEC-002.
- Shell commands use Git Bash syntax. The repo path in Bash is `/c/Users/sawettachats/Desktop/PortfolioWeb/riw-portfolio`, written below as `$REPO`. Run `export REPO=/c/Users/sawettachats/Desktop/PortfolioWeb/riw-portfolio` once per shell.

## File map

| Path (repo-relative) | Responsibility | Task |
|---|---|---|
| `.gitignore` | Keeps build output, env files and raw data files out of git | 0.2 |
| `AGENTS.md` | Root agent instructions (standard 3.1), plus the Next.js agent block | 0.3, 3.3, 3.9 |
| `CLAUDE.md` | Imports `AGENTS.md` and `GEMINI.md`, Claude Code notes | 0.3, 2.3 |
| `README.md` | Repo purpose, rules, commands | 0.3, 3.9 |
| `docs/README.md` | Index of `docs/` | 0.4 |
| `docs/reference/*` | Bootstrap standard, design, this plan, mockup | 0.4 |
| `docs/context/*.md` | Project context 01, 02, 03, 05, 07, 08, glossary | 1.1–1.4 |
| `docs/decisions/D01.md`–`D16.md` | Owner decisions | 1.5 |
| `.gb-sdlc/**`, `.claude/skills/gb-*/SKILL.md` | gb-sdlc framework, copied and adjusted | 2.1, 2.2 |
| `GEMINI.md` | gb-sdlc master instructions | 2.3 |
| `HANDOFF.md`, `TODO.md`, `docs/specs/OUT_OF_SCOPE.md` | Session state, proto-spec register, deferred items | 2.4 |
| `docs/{specs,architectures,knowledges/features,researches,battlegrounds,plans,plan-records}/README.md` | One-line folder descriptions | 2.5 |
| `docs/deployment.md` | Deployment owner steps | 2.5 |
| `docs/researches/2026-12-01-stack-versions.md` | Verified versions and static-export limits | 3.2, 3.3 |
| `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `biome.json`, `.nvmrc`, `.env.example` | App toolchain | 3.3, 3.4 |
| `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` | Placeholder app | 3.5 |
| `vitest.config.mts`, `tests/setup.ts`, `tests/home.test.tsx` | Unit test harness and first test | 3.5 |
| `scripts/check-public-safe.ts`, `tests/public-safe.test.ts` | Guard against internal data in tracked files | 3.6 |
| `vercel.json`, `tests/vercel-config.test.ts` | Security headers and their test | 3.7 |
| `playwright.config.ts`, `e2e/smoke.spec.ts` | E2E harness and first test | 3.8 |
| `.github/workflows/ci.yml` | CI | 3.9 |
| `docs/knowledges/code-standards.md`, `docs/architectures/tech-stack.md` | Toolchain rules and stack summary read by gb-sdlc planners | 3.9b |

---

# Phase 0 — Repository skeleton

### Task 0.1: Create the repository folder

**Files:**
- Create: `C:\Users\sawettachats\Desktop\PortfolioWeb\riw-portfolio\` (folder)

- [ ] **Step 1: Create the folder and initialise git**

```bash
export REPO=/c/Users/sawettachats/Desktop/PortfolioWeb/riw-portfolio
mkdir -p "$REPO" && cd "$REPO" && git init -b main
```

Expected: `Initialized empty Git repository in C:/Users/sawettachats/Desktop/PortfolioWeb/riw-portfolio/.git/`

- [ ] **Step 2: Confirm the folder is empty apart from `.git`**

Run: `ls -A "$REPO"`
Expected: `.git`

### Task 0.2: `.gitignore`

**Files:**
- Create: `.gitignore`

- [ ] **Step 1: Write `.gitignore`**

```gitignore
# dependencies
node_modules/

# build output
/.next/
/out/
*.tsbuildinfo
next-env.d.ts

# hosting
.vercel/

# tests
/coverage/
playwright-report/
test-results/
blob-report/
playwright/.cache/

# logs
*.log

# env (commit .env.example only)
.env
.env.*
!.env.example

# local agent settings
.claude/settings.local.json
CLAUDE.local.md

# OS
.DS_Store
Thumbs.db

# raw source data and personal documents never enter this public repo
*.csv
*.tsv
*.xls
*.xlsx
*.xlsm
*.xlsb
*.ods
Resume/
```

- [ ] **Step 2: Verify that git ignores a CSV**

Run: `cd "$REPO" && touch probe.csv && git status --porcelain && rm probe.csv`
Expected: only `?? .gitignore` (the new, untracked `.gitignore`); no `probe.csv` line, because the CSV is ignored.

- [ ] **Step 3: Write `.gitattributes`** (added during execution on 2026-12-01: this machine has `core.autocrlf=true`, which would check files out with CRLF and make Biome's LF formatting check fail; the owner also works on macOS)

```gitattributes
* text=auto eol=lf
*.png binary
*.jpg binary
*.jpeg binary
*.ico binary
*.pdf binary
*.woff2 binary
```

### Task 0.3: Root `AGENTS.md`, `CLAUDE.md`, `README.md`

**Files:**
- Create: `AGENTS.md`, `CLAUDE.md`, `README.md`

- [ ] **Step 1: Write `AGENTS.md`**

```markdown
# AGENTS.md

Instructions for AI coding agents (Codex, Claude Code, others) working in this repo.

## Talk to the user in Thai

The user (project owner, maintains everything) prefers Thai in conversation. Code, comments, commit messages and docs are in English. User-facing copy on the website is in English and Thai (decision D04).

## What this repo is

The personal portfolio website of Sawettachat Suthum (Riw): one Next.js app, built as a static export and hosted on Vercel. The repo root is also the gb-sdlc root (decisions D01, D15). Remote: not created yet (owner step), branch `main`.

| Path | State |
|---|---|
| `src/`, `content/`, `public/` | Next.js app (static export). A placeholder page until SPEC-001 is approved. |
| `docs/` | Project context, decisions, specs and plans (English). |
| `.gb-sdlc/`, `.claude/skills/` | Spec-driven workflow. Master rules: `GEMINI.md`. **Current state and next steps: `HANDOFF.md`.** |

## Read before working

1. `README.md` for the rules
2. `docs/context/01-overview.md` to the last numbered file, plus `docs/context/glossary.md`
3. `HANDOFF.md`, `TODO.md`, then `GEMINI.md` (gb-sdlc rules)
4. Next.js work: read the relevant guide in `node_modules/next/dist/docs/` before using a Next.js API

## Rules

- Never commit secrets. `.env*` is ignored; commit `.env.example` with placeholders.
- The repo is public. Never commit internal company data: raw CSV or Excel exports, internal URLs or IP addresses, internal request numbers, internal file names, or screenshots of real data. Project text follows the public-safe rules in `docs/context/05-content-model.md`.
- Never commit personal documents (ID cards, house registration, transcripts). They stay in `..\Resume\`, outside the repo.
- Ask before pushing, deploying, or spending money on any paid service.
- Commit and push only when the user asks.

## Commands

The npm scripts arrive with the Next.js scaffold in bootstrap phase 3.

## Open items

See `docs/context/08-open-decisions.md`.
```

- [ ] **Step 2: Write `CLAUDE.md`** (one line for now; Task 2.3 extends it)

```markdown
@AGENTS.md
```

- [ ] **Step 3: Write `README.md`**

```markdown
# riw-portfolio

The personal portfolio website of Sawettachat Suthum (Riw): a static Next.js site in English and Thai, hosted on Vercel.

| Path | What |
|---|---|
| `src/` | Next.js App Router code |
| `content/` | Site copy as JSON: profile, experience, projects, UI strings |
| `public/` | Images and the CV PDF |
| `docs/` | Context, decisions, specs and plans |
| `.gb-sdlc/` | Spec-driven workflow framework |

## Rules

- Work on a branch and open a pull request into `main`. Pushing `main` deploys production.
- Never commit secrets. Commit `.env.example` with placeholder values instead.
- The repo is public. Never commit internal company data (raw CSV or Excel exports, internal URLs or IP addresses, request numbers, internal file names, screenshots of real data). Project text is rewritten to be public-safe first.
- Never commit personal documents (ID cards, house registration, transcripts).
- Deferred ideas go to `TODO.md`, never into code as `TODO` comments.

## Commands

The npm scripts arrive with the Next.js scaffold in bootstrap phase 3.
```

### Task 0.4: `docs/README.md` and reference files

**Files:**
- Create: `docs/README.md`
- Create (copies): `docs/reference/project-bootstrap-standard.md`, `docs/reference/2026-12-01-portfolio-bootstrap-design.md`, `docs/reference/2026-12-01-portfolio-bootstrap-phases-0-3.md`, `docs/reference/mockups/home-theme-mockup.html`, `docs/reference/mockups/photo.jpeg`

- [ ] **Step 1: Write `docs/README.md`**

```markdown
# docs

| Folder or file | Content |
|---|---|
| `context/` | Project knowledge, numbered. Start at `01-overview.md`. The standard's `04-data` and `06-admin` files are not used, because there is no database and no admin (D01, D16). |
| `decisions/` | Owner decisions `D01`, `D02`, … The gb-sdlc root is the repo root, so every decision lives here. |
| `specs/` | gb-sdlc specifications `SPEC-001`, … and `OUT_OF_SCOPE.md`. |
| `researches/` | Live research notes, `<YYYY-MM-DD>-<topic>.md`. |
| `architectures/` | Current architecture, updated by each plan's documentation task. |
| `knowledges/features/` | Feature docs written by documentation tasks. |
| `battlegrounds/` | Debates between competing approaches. |
| `plans/` | Active plans. |
| `plan-records/` | Verified, archived plans. |
| `reference/` | The bootstrap standard, the bootstrap design and plan, and the theme mockup. |
| `deployment.md` | How the site is deployed (owner steps). |
```

- [ ] **Step 2: Copy the reference files**

```bash
cd "$REPO"
mkdir -p docs/reference/mockups
cp ../project-bootstrap-standard.md docs/reference/
cp ../docs/superpowers/specs/2026-12-01-portfolio-bootstrap-design.md docs/reference/
cp ../docs/superpowers/plans/2026-12-01-portfolio-bootstrap-phases-0-3.md docs/reference/
cp ../mockup/home-theme-mockup.html ../mockup/photo.jpeg docs/reference/mockups/
ls -R docs
```

Expected: `docs/README.md`, `docs/reference/` with three `.md` files, and `docs/reference/mockups/` with `home-theme-mockup.html` and `photo.jpeg`.

### Task 0.5: Phase 0 safety check and checkpoint

- [ ] **Step 1: List every file git would add**

Run: `cd "$REPO" && git add --dry-run .`
Expected: exactly these 10 paths:

```
add '.gitignore'
add 'AGENTS.md'
add 'CLAUDE.md'
add 'README.md'
add 'docs/README.md'
add 'docs/reference/2026-12-01-portfolio-bootstrap-design.md'
add 'docs/reference/2026-12-01-portfolio-bootstrap-phases-0-3.md'
add 'docs/reference/mockups/home-theme-mockup.html'
add 'docs/reference/mockups/photo.jpeg'
add 'docs/reference/project-bootstrap-standard.md'
```

(If any other path appears, especially anything from `Resume/` or any `.csv`/`.xlsx`, stop and tell the owner.)

- [ ] **Step 2: Checkpoint.** Show the owner the tree (`ls -R "$REPO" | grep -v .git`) in Thai and ask whether to commit.

- [ ] **Step 3: Commit (only if the owner says yes)**

```bash
cd "$REPO" && git add . && git commit -m "chore: repository skeleton (bootstrap phase 0)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

# Phase 1 — Context and decisions

### Task 1.1: `docs/context/01-overview.md` and `02-current-state.md`

**Files:**
- Create: `docs/context/01-overview.md`, `docs/context/02-current-state.md`

- [ ] **Step 1: Write `01-overview.md`**

```markdown
# 01 · Overview

Last reviewed: 2026-12-01

## What this is

The personal portfolio website of Sawettachat Suthum (Riw), a Senior Programmer at Hana Microelectronics who builds manufacturing web apps, AI workflows and automation. It is a static site in English and Thai (D01, D04).

## Audience

Recruiters and hiring managers first, then peers and clients.

## What a visitor must be able to do

1. Understand who Riw is and what Riw builds within about 10 seconds (hero, tagline, impact numbers).
2. Browse projects with their business impact, and open a case study for each.
3. Download the CV as a PDF.
4. Contact Riw by email, LinkedIn, GitHub, LINE or phone (D13).
5. Read the whole site in English or Thai.

## Content and how often it changes

Content changes a few times a year: new projects, a new CV. It is edited as JSON files in `content/`. There is no admin editor in v1 (D16).

## What success looks like

CV downloads and contact clicks. Analytics are not part of v1 (`TODO.md`, TODO-001).

## Ownership

| Area | Owner |
|---|---|
| Code, content, deployment | Riw (the owner) |

## Reading order

1. [02 · Current state](02-current-state.md)
2. [03 · Architecture](03-architecture.md)
3. [05 · Content model](05-content-model.md)
4. [07 · Roadmap](07-roadmap.md)
5. [08 · Open decisions](08-open-decisions.md)
6. [Glossary](glossary.md)

The full reasoning is in `docs/reference/2026-12-01-portfolio-bootstrap-design.md`.
```

- [ ] **Step 2: Write `02-current-state.md`**

```markdown
# 02 · Current state

Last reviewed: 2026-12-01

| Area | State |
|---|---|
| Live site | Nothing live yet. Target: Vercel on `*.vercel.app` (D09, D10). |
| Repository | Local only, at `C:\Users\sawettachats\Desktop\PortfolioWeb\riw-portfolio\` (D02). No GitHub remote yet; it will be public (D03). |
| App | Bootstrap in progress. After phase 3: a Next.js scaffold with one placeholder page. |
| Content | Not written yet. Sources: the CV, the contribution CSV (kept outside the repo), the graduation project, the MaeMorKratai repo, and the owner for the AI video pipeline. |
| Visual reference | `docs/reference/mockups/home-theme-mockup.html`, theme B (D05). |
```

### Task 1.2: `docs/context/03-architecture.md`

**Files:**
- Create: `docs/context/03-architecture.md`

- [ ] **Step 1: Write the file**

````markdown
# 03 · Architecture

Last reviewed: 2026-12-01

Status: **target, a proposal** until SPEC-001 and SPEC-002 make it real. Today only the bootstrap scaffold exists.

## Build and delivery

```mermaid
flowchart LR
  subgraph repo["riw-portfolio (git, public)"]
    content["content/*.json<br/>profile, projects, dictionaries"]
    src["src/<br/>App Router pages, components"]
    public["public/<br/>images, CV PDF"]
  end
  content --> build["next build<br/>output: export"]
  src --> build
  public --> build
  build --> out["out/<br/>static HTML, CSS, JS"]
  out --> vercel["Vercel CDN<br/>vercel.json headers and redirect"]
  vercel --> visitor["Visitor's browser"]
```

- Nothing runs on a server at request time. There is no database and no API (D01).
- Content is validated with Zod at build time; invalid content fails the build.
- `vercel.json` sets the security headers and the `/` → `/en/` redirect, because Next.js `headers()` and `redirects()` do not apply to a static export (D09).

## Routes (target)

| Route | Page |
|---|---|
| `/` | Redirect to `/en/` (D04) |
| `/en/`, `/th/` | Home |
| `/{lang}/about/` | About |
| `/{lang}/projects/` | All projects with filter tabs |
| `/{lang}/projects/{slug}/` | Project case study |

`trailingSlash: true` makes every route a folder with an `index.html`, so any static server can serve `out/`.
````

### Task 1.3: `docs/context/05-content-model.md`

**Files:**
- Create: `docs/context/05-content-model.md`

- [ ] **Step 1: Write the file**

````markdown
# 05 · Content model

Last reviewed: 2026-12-01

All site copy lives in `content/` as JSON and is validated at build time (SPEC-001 implements the schemas). `L` means a bilingual string: `{ "en": "...", "th": "..." }`, both non-empty.

## Entities

```ts
type L = { en: string; th: string };

profile: {
  name: string; nickname: L; role: L; location: L;
  tagline: L; bio: L;
  photo: string; cv: string;                      // paths under public/
  facts: { label: L; value: L }[];
  stats: { value: string; label: L }[];
  contacts: { email: string; linkedin: string; github: string; line: string; phone: string };
}

experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
education:  { id: string; start: string; end: string | null; degree: L; school: L; note?: L }[]
skills:     { group: L; items: string[] }[]

project: {
  slug: string;                                   // unique, kebab-case
  title: L;
  kind: "work" | "personal" | "academic";
  category: "web" | "ai" | "iot" | "data" | "network";
  period: string;                                 // "2026-05" or "2026-01/2026-05"
  teams: string[];
  highlight: boolean;                             // exactly 6 are true
  order: number;
  summary: L; problem: L; solution: L;
  features: L[];
  tech: string[];
  impact: { costSavingThbPerYear: number | null; label: L };
  links: { label: L; url: string }[];             // public https URLs only
  sourceItems: number[];                          // contribution CSV "Item" numbers; [] if none
}
```

UI strings live in `content/dictionaries/en.json` and `th.json`, which must have identical keys.

## Projects (16)

The full table, with the CSV item mapping and cost savings, is in section 5.2 of `docs/reference/2026-12-01-portfolio-bootstrap-design.md`. Summary:

- **Work (12):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, xray-centralization-portal, elearning-center, quality-bi-reports, ai-inspection-sheet-update, event-e-coupon, manufacturing-tools-improvements, spare-part-online, pdm-workflow-improvements.
- **Personal (2):** maemorkratai-tarot, ai-video-pipeline (D14).
- **Academic and early career (2):** medication-dispensing-app, network-internship.
- **Home highlights (6):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, maemorkratai-tarot, ai-video-pipeline.
- **Cost savings:** shown per project and in total (D12). The 12 work projects sum to 6,739,610.44 THB per year, shown as "~6.7M".

## Public-safe rules (D11)

Allowed: the company name (Hana Microelectronics), department abbreviations, sites (LPN1, LPN2), months, technologies, feature descriptions and cost-saving figures.

Never published:
- internal IP addresses, hostnames or URLs;
- internal request or form numbers;
- internal file names;
- employee names;
- screenshots that show real data;
- the raw CSV or Excel export.

`npm run check` runs `scripts/check-public-safe.ts`. It fails when any file in the repo is a CSV, TSV or spreadsheet (`.csv`, `.tsv`, `.xls`, `.xlsx`, `.xlsm`, `.xlsb`, `.ods`), or when a file under `content/`, `src/` or `public/` contains an IPv4 address or an `.aspx` link.

## Personal data

Published by the owner's choice (D13): name, portrait, email, phone, LinkedIn, GitHub and LINE ID. Nothing else personal (birth date, address, family) goes on the site.

| Item | Value |
|---|---|
| Email | `sawettachatsuthum@gmail.com` |
| Phone | `088-267-6788` |
| LinkedIn | https://www.linkedin.com/in/sawettachat-suthum-0685a8453/ |
| GitHub | https://github.com/riwjung |
| LINE ID | `ddriwdd` |
| Portrait source | `..\Resume\RiwPic.png` (365×487 px), copied to `public/images/` in SPEC-002 |
````

### Task 1.4: `07-roadmap.md`, `08-open-decisions.md`, `glossary.md`

**Files:**
- Create: `docs/context/07-roadmap.md`, `docs/context/08-open-decisions.md`, `docs/context/glossary.md`

- [ ] **Step 1: Write `07-roadmap.md`**

```markdown
# 07 · Roadmap

Last reviewed: 2026-12-01

| Phase | Content | State |
|---|---|---|
| Bootstrap 0 | Repository skeleton | Done 2026-12-01 |
| Bootstrap 1 | Context and decisions | Done 2026-12-01 |
| Bootstrap 2 | gb-sdlc framework | Next |
| Bootstrap 3 | Next.js scaffold, toolchain, CI | Planned |
| SPEC-001 | Site foundation: i18n routing, layout, design tokens and fonts, content schemas and loader, `/` redirect | Planned (Spectre session with the owner) |
| SPEC-002 | Pages and real content: home, about, projects, case studies; owner reviews the Thai copy | Planned |
| Deploy | Owner steps in `docs/deployment.md` | Planned |

After v1, candidates live in `TODO.md`: analytics, dark mode, contact form, admin editor, certificates, custom domain, blog, video section.
```

- [ ] **Step 2: Write `08-open-decisions.md`**

```markdown
# 08 · Open decisions

Last reviewed: 2026-12-01

Remove an entry when it becomes a decision file or is answered.

## Waiting for the owner

| # | Question | Needed by |
|---|---|---|
| 1 | Tech stack of each work project (the contribution CSV has no tech column). | SPEC-002 |
| 2 | AI video pipeline: what it produces, sample output links, and the tools in the chain. The details are on another machine; the owner adds them after the repo is on GitHub. Until then the site shows the project with a "details coming soon" note. | After deploy (owner) |
| 3 | MaeMorKratai repo: keep it private (the site links the live site only) or make it public. | SPEC-002 |
| 4 | Review all Thai copy. | SPEC-002 |

## Deferred until a backend exists

`D-db` (Postgres provider), `D-localdb`, `D-orm`, `D-auth`, `D-captcha`, `D-fallback` from the bootstrap standard. They become relevant only if TODO-003 (contact form) or TODO-004 (admin editor) graduates to a spec.
```

- [ ] **Step 3: Write `glossary.md`**

```markdown
# Glossary

Last reviewed: 2026-12-01

## Work terms (Hana Microelectronics)

| Term | Meaning |
|---|---|
| LPN1, LPN2 | Hana's Lamphun plants 1 and 2 |
| QM | Quality Management department |
| OP4 | Operation 4, the automotive production unit |
| PE, QE | Process Engineering, Quality Engineering |
| IT, MIS | Information Technology, Management Information Systems |
| PDM | Product Data Management (Siemens Teamcenter) |
| DCC | Document Control Center |
| ECN | Engineering Change Notice |
| PFD | Process Flow Diagram |
| SAP routing | The sequence of manufacturing operations defined in SAP |
| BOM | Bill of Materials |
| LCR | The component-placement program creation system that reads BOM files |
| ESD | Electrostatic discharge; ESD garments are anti-static work clothes |
| UHF RFID | Ultra-high-frequency radio tags, read in batches by a reader |
| OQA, IQA | Outgoing and Incoming Quality Assurance |
| FA | Failure Analysis |
| OSL film badge | A dosimeter badge that records radiation exposure for X-ray staff |
| Valor BI | The manufacturing analytics and reporting platform used for quality reports |

## Personal project terms

| Term | Meaning |
|---|---|
| แม่หมอกระต่าย (MaeMorKratai) | "The rabbit fortune teller", the owner's Thai tarot brand and website |
| ดูดวง | Fortune telling |

## Site terms

| Term | Meaning |
|---|---|
| Highlight | One of the 6 projects shown on the home page (`highlight: true`) |
| Kind | `work`, `personal` or `academic` |
| Category | `web`, `ai`, `iot`, `data` or `network` |
| Public-safe | Rewritten so that no internal company data remains (05-content-model.md) |

## Workflow terms (gb-sdlc)

| Term | Meaning |
|---|---|
| Spectre | Spec co-author and auditor persona |
| EARS | Requirement syntax with patterns such as ubiquitous, event-driven, state-driven and unwanted behaviour |
| Proto-spec | A deferred idea in `TODO.md`, with "Why not now?" and graduation criteria |
```

### Task 1.5: Decision files D01–D16

**Files:**
- Create: `docs/decisions/D01.md` … `docs/decisions/D16.md`

Every file uses the gb-sdlc decision template. The `Spec` line points to the bootstrap design, because these decisions come before any spec.

- [ ] **Step 1: Write `D01.md`**

```markdown
# Decision D01: Static site, no backend in v1

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The bootstrap standard defaults to a separate frontend, a backend API and Postgres. Options: a static site, one Next.js app with Postgres, or the full split.

## 2. Decision
A static site: one Next.js app built with `output: "export"`, with content as JSON files in the repo. No database and no API in v1. The repo root is the gb-sdlc root.

## 3. Rationale
- **Security (#1)**: No server code and no database at request time, so almost no attack surface.
- **Technical Debt (#2)**: One deployable, no migrations, no secrets.
- **Speed (#3)**: The fastest path to a live site.

## 4. Consequences
No contact form and no admin editor in v1. Content changes are commits. `docs/api/` is not created. Adding a backend later needs a new decision and spec.
```

- [ ] **Step 2: Write `D02.md`**

```markdown
# Decision D02: Repository location

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The parent folder `PortfolioWeb\` also holds `Resume\`, with personal documents and the raw contribution CSV. The repo is public (D03).

## 2. Decision
The repo lives in `C:\Users\sawettachats\Desktop\PortfolioWeb\riw-portfolio\`. `Resume\` stays outside git.

## 3. Rationale
- **Security (#1)**: The sensitive files cannot be added by accident, not even with `git add -f`.
- **Technical Debt (#2)**: No ignore rules to maintain for personal files.
- **Speed (#3)**: No cost.

## 4. Consequences
Only the CV PDF and the portrait are copied into `public/` (SPEC-002). Content JSON is written by hand from the CSV.
```

- [ ] **Step 3: Write `D03.md`**

```markdown
# Decision D03: Public GitHub repository

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Public or private repository. On GitHub Free, branch rulesets work only on public repositories, and private repositories have a monthly Actions minutes quota.

## 2. Decision
Public.

## 3. Rationale
- **Security (#1)**: Branch rulesets on `main` are available for free. The risk of exposing data is handled by D02, D11 and the public-safe check.
- **Technical Debt (#2)**: Standard CI without minute budgeting.
- **Speed (#3)**: The code is itself portfolio material.

## 4. Consequences
Everything committed is public. `npm run check` includes the public-safe guard (`scripts/check-public-safe.ts`).
```

- [ ] **Step 4: Write `D04.md`**

```markdown
# Decision D04: English and Thai, `/` goes to `/en/`

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The website language: Thai, English or both, and what `/` shows.

## 2. Decision
Both. Routes are `/en/...` and `/th/...`. `/` always redirects to `/en/`; there is no browser-language detection. A language switch keeps the current path.

## 3. Rationale
- **Security (#1)**: No middleware or request-time code.
- **Technical Debt (#2)**: One predictable rule; the dictionary pattern from the Next.js docs, no i18n library.
- **Speed (#3)**: Static generation of both locales.

## 4. Consequences
Every content string is `{ en, th }`. The two dictionaries must have identical keys (tested). The owner reviews the Thai copy before release.
```

- [ ] **Step 5: Write `D05.md`**

```markdown
# Decision D05: Theme B, light, one theme

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The owner asked for an orange and indigo base. The mockup (`docs/reference/mockups/home-theme-mockup.html`) showed theme A (dark) and theme B (light).

## 2. Decision
Theme B, light: white and indigo ink with orange accents. One theme, no dark mode in v1. Tokens: bg `#F5F6FB`, surface `#FFFFFF`, panel `#ECEEF8`, line `#DDE0EE`, line-strong `#B9BEDA`, text `#141B4D`, muted `#4B527E`, orange `#FF7A2F` (fills only), orange-text `#C2410C`, on-orange `#141B4D`, indigo `#2D3BA8`, band `#141B4D`. Fonts: Bai Jamjuree (display), IBM Plex Sans Thai (body), IBM Plex Mono (labels), self-hosted with `next/font`.

## 3. Rationale
- **Security (#1)**: Self-hosted fonts keep the CSP at `font-src 'self'`.
- **Technical Debt (#2)**: One theme to test.
- **Speed (#3)**: The tokens come straight from the mockup.

## 4. Consequences
Orange text uses `#C2410C` (5.2:1); `#FF7A2F` is never used for text on light backgrounds. Dark mode is TODO-002.
```

- [ ] **Step 6: Write `D06.md`**

```markdown
# Decision D06: Tailwind CSS v4

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Styling approach: Tailwind CSS v4 (the `create-next-app` default) or CSS Modules with CSS variables.

## 2. Decision
Tailwind CSS v4. The D05 tokens become CSS variables in `@theme` (SPEC-001).

## 3. Rationale
- **Security (#1)**: Build-time CSS only, no runtime.
- **Technical Debt (#2)**: The owner already uses Tailwind; one styling system.
- **Speed (#3)**: Fastest way to build the pages.

## 4. Consequences
One extra dependency. Styles live in class names; shared tokens live in `src/app/globals.css`.
```

- [ ] **Step 7: Write `D07.md`**

```markdown
# Decision D07: Node.js 26 LTS

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
On 2026-12-01 Node.js 26 is the active LTS and Vercel's default for new projects. Vercel also offers 24 and 22. This machine has Node.js 22.23.5.

## 2. Decision
Pin Node.js 26: `.nvmrc` holds `26`, and `package.json` `engines.node` is `26.x`.

## 3. Rationale
- **Security (#1)**: The longest-supported release line.
- **Technical Debt (#2)**: No forced upgrade in a few months (Node 22 reaches end of life in April 2027).
- **Speed (#3)**: Matches Vercel's default.

## 4. Consequences
Owner step: install Node.js 26 locally before phase 3 (bootstrap plan, Task 3.1). CI reads `.nvmrc`.
```

- [ ] **Step 8: Write `D08.md`**

```markdown
# Decision D08: Vitest and Playwright

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Unit test runner (`D-test` in the standard): Node test runner or Vitest. E2E: Playwright, per the standard.

## 2. Decision
Vitest with React Testing Library and jsdom for unit tests. Playwright for E2E, run against the static build served locally.

## 3. Rationale
- **Security (#1)**: E2E never runs against production.
- **Technical Debt (#2)**: Vitest handles TypeScript and JSX without extra setup.
- **Speed (#3)**: Component tests are straightforward.

## 4. Consequences
`npm test` runs Vitest. `npm run e2e:local` builds and runs Playwright on port 4010 (the dev server and `npm start` stay on port 3010).
```

- [ ] **Step 9: Write `D09.md`**

```markdown
# Decision D09: Vercel, static export, headers in `vercel.json`

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Hosting for a static Next.js site, and where to set the security headers and the `/` redirect.

## 2. Decision
One Vercel project, Root Directory = repo root. Next.js runs with `output: "export"`, `trailingSlash: true` and `images.unoptimized: true`. `vercel.json` sets the security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`) and, from SPEC-001, the `/` → `/en/` redirect.

## 3. Rationale
- **Security (#1)**: Headers apply to every path at the CDN.
- **Technical Debt (#2)**: Next.js `headers()` and `redirects()` do not apply to a static export, so `vercel.json` is the only place that works.
- **Speed (#3)**: Free tier, previews per pull request.

## 4. Consequences
The CSP allows `'unsafe-inline'` scripts, because a static App Router export inlines its hydration scripts. A unit test guards the headers. Locally served builds (`serve`) do not apply `vercel.json`.
```

- [ ] **Step 10: Write `D10.md`**

```markdown
# Decision D10: `*.vercel.app` domain for now

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Custom domain now, or the free Vercel subdomain.

## 2. Decision
Use the free `*.vercel.app` subdomain. A custom domain is TODO-006.

## 3. Rationale
- **Security (#1)**: Vercel manages TLS and HSTS on its subdomain.
- **Technical Debt (#2)**: The site URL comes from `NEXT_PUBLIC_SITE_URL`, so changing the domain needs no code change.
- **Speed (#3)**: No purchase or DNS setup.

## 4. Consequences
Buying a domain later is a paid action and needs the owner's approval after a price check.
```

- [ ] **Step 11: Write `D11.md`**

```markdown
# Decision D11: Content source and public-safe rewrite

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The work projects come from the owner's contribution CSV export (21 items, Jan–Sep 2026). It contains internal IP addresses and URLs, internal request numbers and internal file names.

## 2. Decision
The CSV is the source, and every project is rewritten to be public-safe (rules in `docs/context/05-content-model.md`). The 21 items are grouped into 12 work projects. The year typos "Sep,2027" (items 19, 20) and "Sep,2028" (item 21) are September 2026 (owner confirmed on 2026-12-01).

## 3. Rationale
- **Security (#1)**: No internal system details on a public site or in a public repo.
- **Technical Debt (#2)**: `sourceItems` on each project keeps traceability to the CSV without copying it.
- **Speed (#3)**: Grouping keeps the projects page readable.

## 4. Consequences
The CSV never enters the repo (`.gitignore` blocks CSV, TSV and spreadsheet files and `Resume/`; the public-safe check fails on them). Project illustrations are drawn icons, not screenshots.
```

- [ ] **Step 12: Write `D12.md`**

```markdown
# Decision D12: Show all cost-saving figures

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
The CSV holds estimated yearly cost savings per project (internal figures). Options: total only, every figure, or none.

## 2. Decision
Show every figure: per project on cards and case studies, and the total (~6.7M THB per year) in the stats strip.

## 3. Rationale
- **Security (#1)**: The owner accepts publishing these figures.
- **Technical Debt (#2)**: Figures are data (`impact.costSavingThbPerYear`); a test checks that the total matches the stats strip.
- **Speed (#3)**: No rewrite into qualitative impact needed.

## 4. Consequences
Projects without a figure show a qualitative impact label instead.
```

- [ ] **Step 13: Write `D13.md`**

```markdown
# Decision D13: Public contact channels, no form

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Which contact channels to show, given that the site is static (D01).

## 2. Decision
Email, LinkedIn, GitHub (`github.com/riwjung`), LINE and phone, all public. No contact form.

## 3. Rationale
- **Security (#1)**: No form endpoint to abuse. Email and phone are assembled in the browser from parts, so they never appear as plain text in the rendered HTML. They are public in this repo's docs by the owner's choice.
- **Technical Debt (#2)**: Links only.
- **Speed (#3)**: Nothing to build server-side.

## 4. Consequences
The values are listed in `docs/context/05-content-model.md`. A contact form is TODO-003.
```

- [ ] **Step 14: Write `D14.md`**

```markdown
# Decision D14: Personal projects on the site

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
Besides work projects, the owner wants two personal projects on the site.

## 2. Decision
Add MaeMorKratai Center (Thai tarot website, live at https://mmk-frontend-client.maemorkratai.workers.dev/reading/) and the AI video pipeline (Claude through MCP with Blender and Higgsfield), both with `kind: "personal"`, both home highlights.

## 3. Rationale
- **Security (#1)**: Only public links. The MaeMorKratai GitHub repo is private (HTTP 404 when signed out on 2026-12-01), so only the live site is linked unless the owner makes the repo public.
- **Technical Debt (#2)**: `kind` separates work, personal and academic without new page types.
- **Speed (#3)**: Visitors can click through to a live product, which no internal work project allows.

## 4. Consequences
The AI video pipeline details are on another machine. The owner adds them after the repo is on GitHub; until then its card and case study show a "details coming soon" note (08-open-decisions.md).
```

- [ ] **Step 15: Write `D15.md`**

```markdown
# Decision D15: Full gb-sdlc framework at the repo root

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED

## 1. Context & Problem Statement
With no backend (D01), the standard moves the gb-sdlc root to the repo root. Options: the full framework or the lighter frontend variant.

## 2. Decision
The full framework, copied verbatim from the local clone of `riwjung/MaeMorKrataiCenter` (`backend/.gb-sdlc/`, `backend/.claude/skills/gb-*`) on 2026-12-01. Only project-specific wording is changed.

## 3. Rationale
- **Security (#1)**: Specs keep the OWASP pre-check and verification audit.
- **Technical Debt (#2)**: The same process as the owner's other projects.
- **Speed (#3)**: Ready if a backend is added later.

## 4. Consequences
SPEC-001 and SPEC-002 go through Spectre, gb-plan, gb-execute and gb-verify.
```

- [ ] **Step 16: Write `D16.md`**

```markdown
# Decision D16: Values that follow from the static shape

- **Date**: 2026-12-01
- **Spec**: [Bootstrap design](../reference/2026-12-01-portfolio-bootstrap-design.md)
- **Status**: APPROVED (owner confirmed on 2026-12-01)

## 1. Context & Problem Statement
D01 removes the backend, which settles several questions from the standard's decision list.

## 2. Decision
- `D-admin`: later. Content is edited as JSON in the repo (TODO-004).
- `D-media`: images and the CV PDF are static files in `public/`.
- `D-envs`: a Vercel preview per pull request plus production from `main`. No database environments.
- `D-captcha`, `D-fallback`: not applicable.
- `D-db`, `D-localdb`, `D-orm`, `D-auth`: deferred until a backend exists.

## 3. Rationale
- **Security (#1)**: No credentials, no admin surface.
- **Technical Debt (#2)**: Nothing to run besides the static build.
- **Speed (#3)**: No setup.

## 4. Consequences
Revisit when TODO-003 or TODO-004 graduates.
```

### Task 1.6: Phase 1 checkpoint

- [ ] **Step 1: Count the files**

Run: `cd "$REPO" && ls docs/context docs/decisions`
Expected: context has `01-overview.md 02-current-state.md 03-architecture.md 05-content-model.md 07-roadmap.md 08-open-decisions.md glossary.md`; decisions has `D01.md` to `D16.md` (16 files).

- [ ] **Step 2: Checkpoint.** D16 was confirmed by the owner on 2026-12-01 and is written as APPROVED. Report the phase to the owner in Thai.

- [ ] **Step 3: Commit (only if the owner says yes)**

```bash
cd "$REPO" && git add docs && git commit -m "docs: project context and decisions D01-D16 (bootstrap phase 1)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

# Phase 2 — gb-sdlc at the repo root

### Task 2.1: Copy the framework verbatim

**Files:**
- Create: `.gb-sdlc/**` (copy), `.claude/skills/gb-plan/SKILL.md`, `.claude/skills/gb-execute/SKILL.md`, `.claude/skills/gb-verify/SKILL.md` (copy)

- [ ] **Step 1: Copy**

```bash
SRC=/c/Users/sawettachats/source/repos/MaemorkrataiCenter/MaeMorKrataiCenter/backend
cd "$REPO"
cp -r "$SRC/.gb-sdlc" .
mkdir -p .claude/skills
cp -r "$SRC/.claude/skills/gb-plan" "$SRC/.claude/skills/gb-execute" "$SRC/.claude/skills/gb-verify" .claude/skills/
find .gb-sdlc .claude -type f | wc -l
```

Expected: `38`

- [ ] **Step 2: Confirm the copy is byte-identical**

Run: `diff -r "$SRC/.gb-sdlc" .gb-sdlc && diff -r "$SRC/.claude/skills" .claude/skills && echo IDENTICAL`
Expected: `IDENTICAL`

`.gb-sdlc/config.yaml` already matches standard section 5.4, so it stays unchanged (`skills.linked: []`).

### Task 2.2: Adjust project wording in the three skill wrappers

**Files:**
- Modify: `.claude/skills/gb-plan/SKILL.md`, `.claude/skills/gb-execute/SKILL.md`
- Replace: `.claude/skills/gb-verify/SKILL.md`

- [ ] **Step 1: Edit `gb-plan/SKILL.md`** (two exact replacements)

- `Plan an APPROVED backend spec` → `Plan an APPROVED spec`
- `Work inside \`backend/\`.` → `Work at the repo root.`

- [ ] **Step 2: Edit `gb-execute/SKILL.md`** (four exact replacements)

- `Execute an audited gb-sdlc backend plan` → `Execute an audited gb-sdlc plan`
- `Work inside \`backend/\`.` → `Work at the repo root.`
- `` run `make test` and `make check` once`` → `` run `npm run check` and `npm test` once``
- ``- Never deploy or run `[CLOUD]` make targets as part of execution.`` → `- Never push or deploy as part of execution; deploying is an owner step (\`docs/deployment.md\`).`

- [ ] **Step 3: Replace `gb-verify/SKILL.md` with this content**

````markdown
---
name: gb-verify
description: Verify an executed gb-sdlc plan against its spec, run the OWASP Top 10 audit, then archive the plan or route it back to planning. Use when the owner says "gb-verify", "verify the plan", or after gb-execute finishes all tasks. Not for planning or executing.
---

# gb-verify

Entry point for `.gb-sdlc/workflows/04-verification-audit.md`, using the preset `.gb-sdlc/agents/verifier.md` and `.gb-sdlc/guardrails/security-owasp.md`. Work at the repo root.

## 0. Before anything

1. Read `HANDOFF.md`, the spec, and every plan's `00_OVERVIEW.md`.
2. **Gate**: all tasks in all plans for this spec are ticked. If not, stop and point to `gb-execute`.

## 1. Verify (one agent)

Spawn one Agent with `models.verifier`: "Act as `.gb-sdlc/agents/verifier.md` for `docs/specs/<spec>.md`." It checks every acceptance scenario and every decision in `docs/decisions/`, and runs the OWASP Top 10 checklist.

Commands the verification must include:

```sh
npm ci
npm run check
npm test
npm run build
npm run e2e:local
npm audit --audit-level=high
```

**Project addition (2026-12-01):** the site is a static export, so `vercel.json` headers and redirects do not apply when `out/` is served locally. For a change to `vercel.json`, the unit test in `tests/vercel-config.test.ts` must cover it, and the owner checks the deployed preview with `curl -I <preview-url>/en/`. Record what was checked.

## 2. Outcome

- **FAIL**: write `docs/plans/<plan>/failure-feedback.md`, set `HANDOFF.md` status `BLOCKED` with next step "re-plan", and tell the owner. Next is `gb-plan` for the failed part.
- **PASS**: write `docs/plans/<plan>/security-audit.md`; move each `docs/plans/<plan>/` to `docs/plan-records/<plan>/` (keep the estimate and audit files with them); log non-blocking suggestions in `TODO.md`; set `HANDOFF.md` status `IDLE` with the new capabilities; mark the spec `COMPLETED`.

## 3. Report

Tell the owner in Thai what passed, what was logged for later, and that the change is ready for a pull request. Vercel builds a preview for the pull request; production deploys when the owner merges into `main`.
````

- [ ] **Step 4: Confirm no old-project wording remains**

Run: `cd "$REPO" && grep -rn -E "backend/|make (test|check|deploy)|cargo|Worker|D1-only" .claude/skills || echo CLEAN`
Expected: `CLEAN`

### Task 2.3: `GEMINI.md` and the full `CLAUDE.md`

**Files:**
- Create: `GEMINI.md` (copy, then edit section 0)
- Modify: `CLAUDE.md`

- [ ] **Step 1: Copy `GEMINI.md`**

Run: `SRC=/c/Users/sawettachats/source/repos/MaemorkrataiCenter/MaeMorKrataiCenter/backend; cp "$SRC/GEMINI.md" "$REPO/GEMINI.md" && sed -n 8,14p "$REPO/GEMINI.md"`
Expected: line 8 is `> [!IMPORTANT]`, line 9 is `> ## 0. Scope & Harness Isolation Mandate (CRITICAL)`, and line 14 starts with `> 3. **Monorepo Boundary**`.

- [ ] **Step 2: Replace lines 8–14 of `GEMINI.md` with this block**

```markdown
> [!IMPORTANT]
> ## 0. Scope & Harness Isolation Mandate (CRITICAL)
>
> **This repository is a single Next.js app, and its root is the gb-sdlc root.**
> 1. **One root**: Use `.gb-sdlc/`, `GEMINI.md`, `AGENTS.md`, `HANDOFF.md`, `TODO.md` and `docs/` at the repo root. Ignore LLM configuration files in any parent directory above the repo root.
> 2. **No other harnesses**: There are no sub-projects with their own agent configuration. If one is added later, it gets its own isolation rule here first.
> 3. **Public repository**: Everything committed is public. Never commit secrets, personal documents or internal company data (`AGENTS.md`, `docs/context/05-content-model.md`).
```

- [ ] **Step 3: Confirm**

Run: `grep -n -E "backend|frontend|monorepo" "$REPO/GEMINI.md" || echo CLEAN`
Expected: `CLEAN`

- [ ] **Step 4: Replace `CLAUDE.md` with this content**

```markdown
# CLAUDE.md

@AGENTS.md

This project follows the `gb-sdlc` Spec-Driven Development framework. The master instructions are shared across all AI coding agents (Claude Code, Antigravity, Cursor) and live in `GEMINI.md`; they are imported below so there is a single source of truth.

@GEMINI.md

## Claude Code Notes

- Read `HANDOFF.md` first at the start of every session and update it before finishing.
- Agent personas (Spectre, Researcher, Planner, Executor, Verifier) are prompt presets in `.gb-sdlc/agents/`; adopt them by reading the file, or run them as subagents via the Agent tool, giving each the preset file path.
- When the user asks to plan an approved spec ("plan out the spec", "plan docs/specs/x.md"), do not plan it in this chat. Run the `/gb-plan` procedure from `.claude/skills/gb-plan/SKILL.md` (use the complex/deep variant only if the spec's `complexity` says so): estimator, parallel planners, then plan auditor. The same applies to "execute the plan" (`/gb-execute`) and "verify the plan" (`/gb-verify`).
- Read active skills listed in `.gb-sdlc/config.yaml` before planning or writing code.
- Add project-specific Claude Code guidance (build/test commands, conventions) below this line.

## Project notes (2026-12-01)

- **Owner**: one person (Riw) maintains everything. Talk to them in Thai; code, comments, commits and docs stay in English.
- **`/gb-plan`, `/gb-execute`, `/gb-verify`**: these are only entry-point names. The procedures are `.gb-sdlc/workflows/02-planning-battleground.md`, `03-execution-deviation.md` and `04-verification-audit.md`, and the roles they spawn are the presets in `.gb-sdlc/agents/`. Thin Claude Code wrappers live in `.claude/skills/gb-plan`, `gb-execute`, `gb-verify`. Model tiers per role are in `.gb-sdlc/config.yaml` under `models:`.
- **Commands**: npm scripts, listed in `README.md`. There are no `[CLOUD]` scripts; deploying is an owner step (`docs/deployment.md`).
- **One register**: a single `HANDOFF.md` and `TODO.md` at the repo root. The next free proto-spec ID is in the `TODO.md` register.
- **Never commit** secrets, `.env*` files other than `.env.example`, personal documents, or internal company data.
```

### Task 2.4: `HANDOFF.md`, `TODO.md`, `docs/specs/OUT_OF_SCOPE.md`

**Files:**
- Create: `HANDOFF.md`, `TODO.md`, `docs/specs/OUT_OF_SCOPE.md`

- [ ] **Step 1: Write `HANDOFF.md`**

```markdown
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
```

- [ ] **Step 2: Write `TODO.md`**

```markdown
# Project Roadmap & Proto-Spec Incubator (`TODO.md`)

> **The Proto-Spec Concept**:
> In `gb-sdlc`, task files strictly require full code and forbid in-code `// TODO: implement later` placeholders.
> However, during planning, execution, and code review, developers and agents frequently uncover insights, edge cases, refactorings, or architectural enhancements that are **worth not doing right now, but valuable to add later**.
>
> Rather than letting these ideas get lost or polluting active tasks, capture them here as **Proto-Specs** (Candidate Specs).
> When the project is ready for its next cycle, **Spectre** reviews this file and graduates high-value proto-specs into formal specifications (`docs/specs/<spec-name>.md`).

Next free ID: `TODO-009`

---

## 1. Proto-Spec Register

| ID | Title | Priority | Status | Discovered During | Graduated Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TODO-001` | Analytics | P2 | PROPOSED | Bootstrap design | - |
| `TODO-002` | Dark mode | P3 | PROPOSED | Bootstrap design | - |
| `TODO-003` | Contact form | P3 | PROPOSED | Bootstrap design | - |
| `TODO-004` | Admin editor for content | P3 | PROPOSED | Bootstrap design | - |
| `TODO-005` | Certificates section | P3 | PROPOSED | Bootstrap design | - |
| `TODO-006` | Custom domain | P3 | PROPOSED | Bootstrap design | - |
| `TODO-007` | Blog | P3 | PROPOSED | Bootstrap design | - |
| `TODO-008` | Video section | P3 | PROPOSED | Bootstrap design | - |

---

## 2. Active Proto-Specs

### [TODO-001] Analytics
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P2 (Medium)`
- **Why Not Now?**: Not needed to launch v1; it changes the CSP and needs a short privacy note.
- **Context & Problem Statement**: Success is measured by CV downloads and contact clicks, which v1 cannot count.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Vercel Web Analytics (cookieless), with custom events on the CV link and the contact buttons.
  - Add the analytics origin to `connect-src` in `vercel.json` and update `tests/vercel-config.test.ts`.
- **Graduation / Promotion Criteria**:
  - The site is live and the owner wants the numbers.

### [TODO-002] Dark mode
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D05)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: D05 chose one theme; a second theme doubles visual testing.
- **Context & Problem Statement**: The mockup's theme A (dark) exists and could be offered as an option.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Theme A tokens from `docs/reference/mockups/home-theme-mockup.html`; follow `prefers-color-scheme` with a toggle.
- **Graduation / Promotion Criteria**:
  - The owner asks for it after v1.

### [TODO-003] Contact form
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D01, D13)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: It needs a server endpoint, rate limiting and bot protection, which the static shape (D01) does not have.
- **Context & Problem Statement**: Visitors can only use mail, phone or social links.
- **Proto-Spec Sketch (Suggested Approach)**:
  - A serverless function or an external form service; decide `D-captcha` and data retention first.
- **Graduation / Promotion Criteria**:
  - The owner wants messages without visitors leaving the site.

### [TODO-004] Admin editor for content
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D16)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Content changes a few times a year; editing JSON is enough.
- **Context & Problem Statement**: The bootstrap standard (`docs/reference/project-bootstrap-standard.md`) plans a `frontend-admin`, which v1 does not need.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Revisit `D-shape`, `D-db` and `D-auth` together.
- **Graduation / Promotion Criteria**:
  - Content edits become frequent, or someone other than the owner edits content.

### [TODO-005] Certificates section
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: There is no certificate data yet.
- **Context & Problem Statement**: The reference site lists certificates on its About page.
- **Proto-Spec Sketch (Suggested Approach)**:
  - A `certificates.json` content file and a list on the About page.
- **Graduation / Promotion Criteria**:
  - The owner provides certificates.

### [TODO-006] Custom domain
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D10)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: D10 uses `*.vercel.app`; buying a domain costs money.
- **Context & Problem Statement**: A custom domain looks more professional.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Price check first, owner approval, then DNS in Vercel and a new `NEXT_PUBLIC_SITE_URL`.
- **Graduation / Promotion Criteria**:
  - The owner approves a domain and its price.

### [TODO-007] Blog
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Not one of the v1 visitor goals.
- **Context & Problem Statement**: Write-ups could deepen project case studies.
- **Proto-Spec Sketch (Suggested Approach)**:
  - MDX files in `content/posts/`, statically generated.
- **Graduation / Promotion Criteria**:
  - The owner has at least three posts ready.

### [TODO-008] Video section
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: No public video content yet.
- **Context & Problem Statement**: The reference site has a video section; output from the AI video pipeline could fill one.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Embedded videos need CSP `frame-src` for the host; prefer self-hosted MP4 in `public/` if files are small.
- **Graduation / Promotion Criteria**:
  - The owner has public video links or files.

---

## 3. Graduated & Archived Proto-Specs

None yet.
```

- [ ] **Step 3: Write `docs/specs/OUT_OF_SCOPE.md`**

```markdown
# Out of Scope Register

This document captures items, secondary features, and unaddressed edge cases deferred during specification discussions with **Spectre** to avoid context bloat, scope creep, and token degradation.

It serves as seed context for future Spectre spec sessions or for graduating into candidate Proto-Specs in `TODO.md`.

---

## Deferred Items Register

No entries yet.
```

### Task 2.5: Empty `docs/` folders and `docs/deployment.md`

**Files:**
- Create: `docs/specs/README.md`, `docs/architectures/README.md`, `docs/knowledges/features/README.md`, `docs/researches/README.md`, `docs/battlegrounds/README.md`, `docs/plans/README.md`, `docs/plan-records/README.md`, `docs/deployment.md`

- [ ] **Step 1: Write the one-line READMEs**

```bash
cd "$REPO"
mkdir -p docs/architectures docs/knowledges/features docs/researches docs/battlegrounds docs/plans docs/plan-records
printf '# specs\n\ngb-sdlc specifications (`SPEC-001`, ...) written with Spectre, plus `OUT_OF_SCOPE.md`.\n' > docs/specs/README.md
printf '# architectures\n\nCurrent architecture of the site, updated by each plan'"'"'s documentation task.\n' > docs/architectures/README.md
printf '# features\n\nFeature documentation written by each plan'"'"'s `NN_DOCUMENTATION.md` task.\n' > docs/knowledges/features/README.md
printf '# researches\n\nLive research notes, named `<YYYY-MM-DD>-<topic>.md`.\n' > docs/researches/README.md
printf '# battlegrounds\n\nDebates between competing approaches, `<plan>/<task>/debate.md`.\n' > docs/battlegrounds/README.md
printf '# plans\n\nActive gb-sdlc plans (`<plan>/00_OVERVIEW.md` ... `NN_DOCUMENTATION.md`).\n' > docs/plans/README.md
printf '# plan-records\n\nVerified and audited plans, moved here by gb-verify.\n' > docs/plan-records/README.md
cat docs/architectures/README.md
```

Expected: `# architectures` followed by the description line, with the apostrophe in `plan's` intact.

- [ ] **Step 2: Write `docs/deployment.md`**

````markdown
# Deployment

Last reviewed: 2026-12-01

Production is a Vercel project that builds from `main`. Every pull request gets a preview deployment. There is no database and there are no secrets (D01, D16).

## Owner steps (once)

1. Create a **public** GitHub repository named `riw-portfolio` (D03), add it as `origin`, and push `main`. Ask the agent for the exact commands when ready.
2. In GitHub → Settings → Rules → Rulesets, add a ruleset on `main`: require the `check-and-test` and `e2e` checks, block force pushes, block deletion.
3. In Vercel → Add New → Project, import the repository:
   - Framework preset: Next.js
   - Root Directory: `/`
   - Node.js version: 26.x (also read from `engines.node`)
   - Environment variable: `NEXT_PUBLIC_SITE_URL=https://<project>.vercel.app`
4. After the first deploy, check the headers:
   ```sh
   curl -I https://<project>.vercel.app/
   ```
   The response must include `content-security-policy`, `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy` and `x-frame-options: DENY`.
5. Open the site on a phone and in Safari. Record the results, with dates, in `HANDOFF.md`.

## Day to day

Open a pull request, check the Vercel preview link on the pull request, merge into `main` to deploy production.
````

### Task 2.6: Phase 2 checkpoint

- [ ] **Step 1: Confirm the gb-sdlc root files**

Run: `cd "$REPO" && ls -A`
Expected: `.claude .gb-sdlc .git .gitattributes .gitignore AGENTS.md CLAUDE.md GEMINI.md HANDOFF.md README.md TODO.md docs`

- [ ] **Step 2: Checkpoint.** Show the owner, in Thai, the gb-sdlc files and the wording changes from Task 2.2 and 2.3. Ask whether to commit.

- [ ] **Step 3: Commit (only if the owner says yes)**

```bash
cd "$REPO" && git add . && git commit -m "chore: gb-sdlc framework at the repo root (bootstrap phase 2)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

# Phase 3 — Next.js scaffold

### Task 3.1: Owner step — install Node.js 26

This changes system software, so the owner runs it.

- [ ] **Step 1: Ask the owner to choose and run one option in PowerShell**

Option A, keep Node 22 for other projects and switch per project (recommended, because other work projects on this machine may rely on Node 22):

```powershell
winget install --id CoreyButler.NVMforWindows --exact
# open a new terminal, then:
nvm install 26
nvm use 26
```

Option B, replace the system Node with the current LTS:

```powershell
winget upgrade --id OpenJS.NodeJS.LTS --exact
```

If winget reports that the package is not installed, run `winget install --id OpenJS.NodeJS.LTS --exact` instead.

- [ ] **Step 2: Verify in a new terminal**

Run: `node -v && npm -v`
Expected: `v26.` followed by any minor and patch, then an npm version (11 or later).

Do not continue until `node -v` prints v26.

### Task 3.2: Research note — versions on 2026-12-01

**Files:**
- Create: `docs/researches/2026-12-01-stack-versions.md`

- [ ] **Step 1: Re-check the versions** (they may have moved since the plan was written)

```bash
for p in next create-next-app react @biomejs/biome vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @playwright/test serve @types/node; do printf "%s " $p; npm view $p version; done
```

Expected: one version per line. Compare with the table in Step 2. If `create-next-app` is newer than 16.4.6, use the newer version in Task 3.3 and record that.

- [ ] **Step 2: Write the note** (replace a version in the table only if Step 1 printed a different one)

```markdown
# Stack versions and static-export limits

- **Date**: 2026-12-01
- **Researcher**: Claude Code (bootstrap)
- **Question**: Which versions does the scaffold use, and what does a static export not support?

## 1. Versions (npm registry, 2026-12-01)

| Package | Version |
|---|---|
| next, create-next-app | 16.4.6 |
| react | 19.3.1 |
| @biomejs/biome | 2.6.9 |
| vitest | 5.1.2 |
| @vitejs/plugin-react | 6.3.0 |
| jsdom | 31.0.1 |
| @testing-library/react | 16.3.3 |
| @testing-library/dom | 10.4.2 |
| @testing-library/jest-dom | 8.0.0 |
| @playwright/test | 1.65.1 |
| serve | 14.2.8 |
| @types/node | 26.6.11 |

## 2. Node.js

Node.js release index (https://nodejs.org/dist/index.json, 2026-12-01): v26.14.0 is LTS "Lithium", v24.23.0 is LTS "Krypton", v22.23.5 is LTS "Jod" (maintenance until April 2027).

Vercel: Node.js 26 LTS is generally available and is the default for new projects; 24.x and 22.x are also offered. Sources: https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel, https://vercel.com/docs/functions/runtimes/node-js/node-js-versions

## 3. create-next-app 16.4.6 flags used

`--ts --tailwind --biome --app --src-dir --import-alias "@/*" --use-npm --disable-git --agents-md --no-agent-feedback --yes`. Tailwind and `AGENTS.md` are on by default. `--biome` replaces ESLint.

## 4. Static export limits

Copied from the static exports guide in `node_modules/next/dist/docs/` (Task 3.3, Step 6).

## 5. GitHub Actions

`actions/checkout` latest release v7.0.1, `actions/setup-node` latest release v7.1.0 (GitHub API, 2026-12-01). The workflow uses `@v7`.
```

### Task 3.3: Scaffold with create-next-app and move it into the repo

**Files:**
- Create (from the scaffold): `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `biome.json`, `src/**`, `public/**`
- Modify: `AGENTS.md` (append the Next.js block), `docs/researches/2026-12-01-stack-versions.md` (section 4)

The repo root is not empty, so the scaffold is generated next to it and the app files are copied in.

- [ ] **Step 1: Generate the scaffold next to the repo**

npm package names cannot start with `_`, so the project is created as `riw-portfolio` inside a `_scaffold` folder (corrected during execution on 2026-12-01).

```bash
mkdir -p /c/Users/sawettachats/Desktop/PortfolioWeb/_scaffold
cd /c/Users/sawettachats/Desktop/PortfolioWeb/_scaffold
npx --yes create-next-app@16.4.6 riw-portfolio --ts --tailwind --biome --app --src-dir --import-alias "@/*" --use-npm --disable-git --agents-md --no-agent-feedback --yes
ls -A riw-portfolio
```

Expected: the command ends with `Success! Created riw-portfolio`. The listing includes `AGENTS.md biome.json next.config.ts package.json package-lock.json public src tsconfig.json`. There is no `postcss.config.mjs`: create-next-app 16.4.6 wires Tailwind v4 through the `@tailwindcss/turbopack` loader in `next.config.ts` instead of PostCSS.

- [ ] **Step 2: Copy the app files into the repo**

```bash
cd /c/Users/sawettachats/Desktop/PortfolioWeb/_scaffold/riw-portfolio
cp -r src public package.json package-lock.json tsconfig.json next.config.ts biome.json "$REPO/"
```

- [ ] **Step 3: Append the Next.js agent block to the root `AGENTS.md`**

```bash
cd /c/Users/sawettachats/Desktop/PortfolioWeb/_scaffold/riw-portfolio
printf '\n' >> "$REPO/AGENTS.md"
sed -n '/BEGIN:nextjs-agent-rules/,/END:nextjs-agent-rules/p' AGENTS.md >> "$REPO/AGENTS.md"
tail -12 "$REPO/AGENTS.md"
```

Expected: the tail ends with `<!-- END:nextjs-agent-rules -->`.

- [ ] **Step 4: Remove the scaffold folder**

Run: `rm -rf /c/Users/sawettachats/Desktop/PortfolioWeb/_scaffold && ls /c/Users/sawettachats/Desktop/PortfolioWeb`  (this removes `_scaffold/riw-portfolio` with it)
Expected: `Resume  docs  mockup  project-bootstrap-standard.md  riw-portfolio` (no `_scaffold`).

- [ ] **Step 5: Install from the lockfile**

Run: `cd "$REPO" && npm ci`
Expected: `added N packages`, no errors.

- [ ] **Step 6: Record the static-export limits**

Run: `cd "$REPO" && grep -ril "output: 'export'\|output: \"export\"" node_modules/next/dist/docs | head`

Open the static exports guide (`node_modules/next/dist/docs/01-app/02-guides/static-exports.md`). Replace the line under section 4 of `docs/researches/2026-12-01-stack-versions.md` with its App Router "Unsupported Features" list, copied verbatim as bullets, followed by a line naming the guide's file path.

Then append this section to the end of the research note:

```markdown
## 6. What create-next-app 16.4.6 generated (2026-12-01)

- No `postcss.config.mjs`. Tailwind v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts` (`tailwindcss` and `@tailwindcss/turbopack` 4.3.3).
- `next.config.ts` had `cacheComponents: true` and `partialPrefetching: true`. We removed both: the site is a full static export and uses neither.
- Pinned by the scaffold: `react` and `react-dom` 19.3.0, `@biomejs/biome` 2.4.2, `typescript` ^5, `@types/node` ^20 (raised to 26 in Task 3.5). These pins are kept; upgrades go through a later spec.
```

### Task 3.4: Package scripts, Node pin, Next config, Biome config, env example

**Files:**
- Modify: `package.json`, `next.config.ts`, `biome.json`
- Create: `.nvmrc`, `.env.example`

- [ ] **Step 1: Set the package metadata and scripts**

```bash
cd "$REPO"
npm pkg set name=riw-portfolio
npm pkg set engines.node=26.x
npm pkg set type=module
npm pkg set scripts.dev="next dev --hostname 127.0.0.1 --port 3010"
npm pkg set scripts.build="next build"
npm pkg set scripts.start="serve out --listen tcp://127.0.0.1:3010"
npm pkg set scripts.typecheck="next typegen && tsc --noEmit"
npm pkg set scripts.lint="biome check ."
npm pkg set scripts.format="biome format --write ."
npm pkg set scripts.check="biome check . && next typegen && tsc --noEmit && node scripts/check-public-safe.ts"
npm pkg set scripts.test="vitest run"
npm pkg set "scripts.e2e:local=next build && playwright test"
npm pkg get scripts engines
```

Expected: the printed JSON shows exactly these scripts and `"engines": { "node": "26.x" }`.

`type: module` lets Node 26 run `scripts/check-public-safe.ts` as ESM without the `MODULE_TYPELESS_PACKAGE_JSON` warning (added during execution on 2026-12-01). `next typegen` writes `next-env.d.ts` and route types. That file is git-ignored, so a fresh checkout (CI) needs it generated before `tsc` runs.

- [ ] **Step 1b: Confirm `next typegen` exists in this Next.js version**

Run: `cd "$REPO" && npx next typegen && ls next-env.d.ts`
Expected: `next-env.d.ts` is listed. If the command is unknown, stop and tell the owner; the `check` and `typecheck` scripts then need `next build` first instead.

- [ ] **Step 2: Write `.nvmrc`**

```
26
```

- [ ] **Step 3: Replace `next.config.ts`**

This keeps the scaffold's Tailwind loader rule and drops the scaffold's `cacheComponents: true` and `partialPrefetching: true`. Those were create-next-app defaults; a fully static export does not use them. A build spike on 2026-12-01 confirmed that this config exports `out/` and compiles Tailwind classes.

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

- [ ] **Step 4: Replace `biome.json`**

```json
{
  "$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
  "vcs": { "enabled": true, "clientKind": "git", "useIgnoreFile": true },
  "files": {
    "ignoreUnknown": true,
    "includes": ["**", "!**/*.md", "!docs", "!.gb-sdlc", "!.claude"]
  },
  "css": { "parser": { "tailwindDirectives": true } },
  "formatter": { "enabled": true, "indentStyle": "space", "indentWidth": 2, "lineWidth": 100 },
  "linter": {
    "enabled": true,
    "rules": { "recommended": true },
    "domains": { "next": "recommended", "react": "recommended" }
  },
  "assist": { "actions": { "source": { "organizeImports": "on" } } }
}
```

- [ ] **Step 5: Write `.env.example`**

```
# Public base URL of the deployed site, used for canonical links, the sitemap and Open Graph tags. Not a secret.
NEXT_PUBLIC_SITE_URL=https://riw-portfolio.vercel.app
```

- [ ] **Step 6: Validate the Biome config**

Run: `cd "$REPO" && npx biome check biome.json`
Expected: `Checked 1 file` with no errors. If Biome reports an unknown key, run `npx biome migrate --write`, then re-run.

### Task 3.5: Vitest harness and the placeholder page (test first)

**Files:**
- Create: `vitest.config.mts`, `tests/setup.ts`, `tests/home.test.tsx`
- Replace: `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`
- Delete: `public/*.svg` (unused scaffold images)

- [ ] **Step 1: Install the test dependencies and current Node types**

Run: `cd "$REPO" && npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @types/node@26`
Expected: `added N packages`, no errors.

- [ ] **Step 2: Write `vitest.config.mts`**

```ts
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
```

- [ ] **Step 3: Write `tests/setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});
```

- [ ] **Step 4: Write the failing test `tests/home.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("placeholder home page", () => {
  it("shows the site name as the main heading", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Riw Portfolio" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Run it and watch it fail**

Run: `cd "$REPO" && npx vitest run tests/home.test.tsx`
Expected: FAIL with `Unable to find an accessible element with the role "heading" and name "Riw Portfolio"` (the scaffold page has a different heading).

- [ ] **Step 6: Replace `src/app/page.tsx`**

```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold">Riw Portfolio</h1>
      <p>Site under construction.</p>
    </main>
  );
}
```

- [ ] **Step 7: Replace `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Riw Portfolio",
  description: "Portfolio of Sawettachat Suthum (Riw), Senior Programmer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 8: Replace `src/app/globals.css`** (the D05 tokens and fonts arrive with SPEC-001)

```css
@import "tailwindcss";
```

- [ ] **Step 9: Delete the unused scaffold images**

Run: `cd "$REPO" && rm -f public/*.svg && ls -A public`
Expected: empty output (the folder exists and is empty).

- [ ] **Step 10: Run the test and watch it pass**

Run: `cd "$REPO" && npx vitest run tests/home.test.tsx`
Expected: `1 passed`.

### Task 3.6: Public-safe guard (test first)

**Files:**
- Create: `tests/public-safe.test.ts`, `scripts/check-public-safe.ts`

- [ ] **Step 1: Write the failing test `tests/public-safe.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { findViolations } from "../scripts/check-public-safe";

describe("findViolations", () => {
  it("flags a raw data file anywhere in the repo", () => {
    expect(findViolations([{ path: "docs/export.csv", text: "" }])).toEqual([
      { path: "docs/export.csv", rule: "raw-data-file", match: "docs/export.csv" },
    ]);
  });

  it("flags an IPv4 address in content", () => {
    const files = [{ path: "content/projects/x.json", text: '{"url":"http://10.1.2.3/app"}' }];
    expect(findViolations(files)).toEqual([
      { path: "content/projects/x.json", rule: "ipv4-address", match: "10.1.2.3" },
    ]);
  });

  it("flags an .aspx link in source code", () => {
    const files = [{ path: "src/app/page.tsx", text: 'href="/legacy/default.aspx"' }];
    expect(findViolations(files)).toEqual([
      { path: "src/app/page.tsx", rule: "aspx-url", match: ".aspx" },
    ]);
  });

  it("ignores text files outside content/, src/ and public/", () => {
    expect(findViolations([{ path: "docs/notes.md", text: "server 10.1.2.3" }])).toEqual([]);
  });

  it("passes clean content", () => {
    expect(findViolations([{ path: "content/profile.json", text: '{"name":"Riw"}' }])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `cd "$REPO" && npx vitest run tests/public-safe.test.ts`
Expected: FAIL, because the import `../scripts/check-public-safe` cannot be resolved.

- [ ] **Step 3: Write `scripts/check-public-safe.ts`**

```ts
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

export type SourceFile = { path: string; text: string };
export type Violation = { path: string; rule: string; match: string };

const SCANNED_PREFIXES = ["content/", "src/", "public/"];
const TEXT_EXTENSIONS = [".json", ".ts", ".tsx", ".css", ".md", ".html", ".txt", ".svg"];
const RAW_DATA_EXTENSIONS = [".csv", ".tsv", ".xls", ".xlsx", ".xlsm", ".xlsb", ".ods"];
const RULES: ReadonlyArray<{ rule: string; pattern: RegExp }> = [
  { rule: "ipv4-address", pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/ },
  { rule: "aspx-url", pattern: /\.aspx\b/i },
];

function hasExtension(filePath: string, extensions: readonly string[]): boolean {
  const lower = filePath.toLowerCase();
  return extensions.some((extension) => lower.endsWith(extension));
}

export function needsTextScan(filePath: string): boolean {
  return (
    SCANNED_PREFIXES.some((prefix) => filePath.startsWith(prefix)) &&
    hasExtension(filePath, TEXT_EXTENSIONS)
  );
}

export function findViolations(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  for (const file of files) {
    if (hasExtension(file.path, RAW_DATA_EXTENSIONS)) {
      violations.push({ path: file.path, rule: "raw-data-file", match: file.path });
      continue;
    }
    if (!needsTextScan(file.path)) {
      continue;
    }
    for (const { rule, pattern } of RULES) {
      const found = file.text.match(pattern);
      if (found) {
        violations.push({ path: file.path, rule, match: found[0] });
      }
    }
  }
  return violations;
}

function listRepoFiles(): string[] {
  const output = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  return output.split("\0").filter((entry) => entry.length > 0);
}

function main(): void {
  const files = listRepoFiles().map((filePath) => ({
    path: filePath,
    text: needsTextScan(filePath) ? readFileSync(filePath, "utf8") : "",
  }));
  const violations = findViolations(files);
  if (violations.length === 0) {
    console.log(`public-safe check: ${files.length} files, no violations`);
    return;
  }
  for (const violation of violations) {
    console.error(`${violation.path}: ${violation.rule} (${violation.match})`);
  }
  process.exitCode = 1;
}

if (import.meta.main) {
  main();
}
```

- [ ] **Step 4: Run the test and watch it pass**

Run: `cd "$REPO" && npx vitest run tests/public-safe.test.ts`
Expected: `5 passed`.

- [ ] **Step 5: Run the guard against the real repo**

Run: `cd "$REPO" && node scripts/check-public-safe.ts`
Expected: `public-safe check: N files, no violations` (N is the number of tracked and untracked, non-ignored files). Exit code 0.

### Task 3.7: Security headers in `vercel.json` (test first)

**Files:**
- Create: `tests/vercel-config.test.ts`, `vercel.json`

- [ ] **Step 1: Write the failing test `tests/vercel-config.test.ts`**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type HeaderRule = { source: string; headers: { key: string; value: string }[] };
type VercelConfig = { headers: HeaderRule[] };

function loadConfig(): VercelConfig {
  return JSON.parse(readFileSync("vercel.json", "utf8")) as VercelConfig;
}

function headersForAllPaths(): Map<string, string> {
  const rule = loadConfig().headers.find((entry) => entry.source === "/(.*)");
  if (rule === undefined) {
    throw new Error('vercel.json has no header rule for source "/(.*)"');
  }
  return new Map(rule.headers.map((header) => [header.key.toLowerCase(), header.value]));
}

describe("vercel.json security headers", () => {
  it("sets the baseline headers on every path", () => {
    const headers = headersForAllPaths();
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("permissions-policy")).toBe("camera=(), microphone=(), geolocation=()");
    expect(headers.get("x-frame-options")).toBe("DENY");
  });

  it("sends a CSP that blocks framing, plugins and foreign origins", () => {
    const csp = headersForAllPaths().get("content-security-policy") ?? "";
    for (const directive of [
      "default-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "font-src 'self'",
      "connect-src 'self'",
    ]) {
      expect(csp).toContain(directive);
    }
  });

  it("does not allow eval in scripts", () => {
    const csp = headersForAllPaths().get("content-security-policy") ?? "";
    expect(csp).not.toContain("unsafe-eval");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `cd "$REPO" && npx vitest run tests/vercel-config.test.ts`
Expected: FAIL with `ENOENT: no such file or directory, open 'vercel.json'`.

- [ ] **Step 3: Write `vercel.json`**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'"
        },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    }
  ]
}
```

- [ ] **Step 4: Run the test and watch it pass**

Run: `cd "$REPO" && npx vitest run tests/vercel-config.test.ts`
Expected: `3 passed`.

### Task 3.8: Playwright harness and smoke test

**Files:**
- Create: `playwright.config.ts`, `e2e/smoke.spec.ts`

- [ ] **Step 1: Install Playwright, `serve` and Chromium**

Run: `cd "$REPO" && npm i -D @playwright/test serve && npx playwright install chromium`
Expected: packages added, then Chromium downloaded (about 150 MB).

- [ ] **Step 2: Write `playwright.config.ts`**

```ts
import { defineConfig, devices } from "@playwright/test";

const PORT = 4010;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx serve out --listen tcp://127.0.0.1:${PORT} --no-clipboard`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !isCI,
  },
});
```

- [ ] **Step 3: Write `e2e/smoke.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("home page renders the placeholder heading without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Riw Portfolio" })).toBeVisible();
  expect(errors).toEqual([]);
});
```

- [ ] **Step 4: Run the E2E suite**

Run: `cd "$REPO" && npm run e2e:local`
Expected: `next build` finishes with `Export successful` (or the version's equivalent line about `out/`), then Playwright reports `1 passed`.

### Task 3.9: CI workflow and docs updates

**Files:**
- Create: `.github/workflows/ci.yml`
- Modify: `README.md`, `AGENTS.md` (the `## Commands` sections)

- [ ] **Step 1: Write `.github/workflows/ci.yml`**

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
permissions:
  contents: read
jobs:
  check-and-test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm test
      - run: npm run build
      - run: npm audit --audit-level=high
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run e2e:local
```

- [ ] **Step 2: Replace the `## Commands` section of `README.md`** (the heading and the line under it) with:

````markdown
## Commands

Requires Node.js 26 (`.nvmrc`).

```sh
npm ci
npm run dev        # http://127.0.0.1:3010/
npm run check      # Biome, tsc and the public-safe guard
npm test           # Vitest
npm run build      # static export to out/
npm start          # serve out/ on http://127.0.0.1:3010/
npm run e2e:local  # build, then Playwright against out/ on port 4010
```

| Script | What it does |
|---|---|
| `dev` | Next.js dev server on 127.0.0.1:3010 |
| `build` | Static export into `out/` |
| `start` | Serves `out/` on 127.0.0.1:3010 |
| `typecheck` | `next typegen`, then `tsc --noEmit` |
| `lint` | `biome check .` |
| `format` | `biome format --write .` |
| `check` | `biome check .`, `next typegen`, `tsc --noEmit`, then `scripts/check-public-safe.ts` |
| `test` | Vitest, once |
| `e2e:local` | Build, then Playwright against the local static build |

No script changes cloud state. Deploying is an owner step (`docs/deployment.md`).
````

- [ ] **Step 3: Replace the `## Commands` section of `AGENTS.md`** (the heading and the line under it; leave the Next.js block at the end of the file untouched) with:

````markdown
## Commands

```sh
npm ci
npm run dev        # http://127.0.0.1:3010/
npm run check      # Biome, tsc and the public-safe guard
npm test           # Vitest
npm run build      # static export to out/
npm run e2e:local  # build, then Playwright against out/ on port 4010
```
````

- [ ] **Step 4: Validate the workflow file parses as YAML**

Run: `cd "$REPO" && node -e "const fs=require('fs');const t=fs.readFileSync('.github/workflows/ci.yml','utf8');if(!t.includes('node-version-file: .nvmrc'))process.exit(1);console.log('ok')"`
Expected: `ok`. (Full YAML validation happens on GitHub when the owner pushes.)

### Task 3.9b: Code standards and tech stack docs

Added during execution on 2026-12-01: the gb-sdlc estimator and planner read `docs/knowledges/code-standards.md` and `docs/architectures/`. Without them, SPEC-001's first plan would re-bootstrap the toolchain that this phase installs.

**Files:**
- Create: `docs/knowledges/code-standards.md`, `docs/architectures/tech-stack.md`

- [ ] **Step 1: Write `docs/knowledges/code-standards.md`** (from `.gb-sdlc/templates/code-standards.md`)

```markdown
# Code Standards (Living)

> One way of writing code in this project, enforced by tools. Agents follow this file; the first plan creates the toolchain if it is missing (guardrail 05). Prefer adding a lint rule over adding prose.

The toolchain already exists: bootstrap phase 3 installed it on 2026-12-01. Plans follow it and never re-bootstrap it.

## 1. Stack & Toolchain
| Stack | Linter / formatter | Type check | Check command |
| :--- | :--- | :--- | :--- |
| TypeScript, React (Next.js App Router), CSS (Tailwind v4) | Biome (`biome.json`: recommended rules, Next and React domains) | `tsc --noEmit` with `strict`, after `next typegen` | `npm run check` (`biome check . && next typegen && tsc --noEmit && node scripts/check-public-safe.ts`) |

## 2. Test Harness
- Unit runner: Vitest with jsdom and React Testing Library; command: `npm test`. Setup file: `tests/setup.ts` (jest-dom matchers, cleanup after each test).
- E2E runner: Playwright (Chromium) against the static build in `out/`, served by `serve` on 127.0.0.1:4010; command: `npm run e2e:local`.
- Shared fixtures / factories / fakes: none yet.
- Layout: unit tests in `tests/**/*.test.ts(x)`; E2E specs in `e2e/*.spec.ts`; repo scripts in `scripts/`, tested from `tests/`.

## 3. Conventions
- Naming: React components in PascalCase files under `src/components/`; routes follow the App Router (`page.tsx`, `layout.tsx`); test files are named after the unit they test.
- Structure: `src/app/` routes, `src/components/` UI, `src/lib/` content loading, schemas and i18n helpers, `content/` JSON copy, `public/` static assets. The import alias `@/` maps to `src/`.
- Errors: content is validated at build time; invalid content throws and fails the build. There is no runtime server (D01).
- API / data shapes: no API. Content shapes are Zod schemas in `src/lib/schema.ts` (from SPEC-001), documented in `docs/context/05-content-model.md`.
- No suppression comments (`biome-ignore`, `@ts-ignore`) and no in-code `TODO` comments (use `TODO.md`).

## 4. Learned Rules
> Added by each plan's documentation task. Note whether a lint rule now enforces it.
- 2026-12-01 bootstrap: text files use LF line endings (enforced by: `.gitattributes`); Biome formats with 2-space indents and a 100-character line width (enforced by: `biome check`).
```

- [ ] **Step 2: Write `docs/architectures/tech-stack.md`**

```markdown
# Tech stack

Last reviewed: 2026-12-01

| Layer | Choice | Decision |
|---|---|---|
| Runtime | Node.js 26 LTS (`.nvmrc`, `engines.node` `26.x`) | D07 |
| Framework | Next.js 16 App Router, React, TypeScript strict; `output: "export"`, `trailingSlash: true` | D01, D09 |
| Styling | Tailwind CSS v4 | D06 |
| Lint and format | Biome | bootstrap standard |
| Tests | Vitest, React Testing Library, jsdom; Playwright | D08 |
| Hosting | Vercel, static files; headers and redirect in `vercel.json` | D09, D10 |
| Data | JSON files in `content/`, validated at build time; no database | D01, D16 |
| CI | GitHub Actions `ci.yml` with jobs `check-and-test` and `e2e` | D03 |

The build diagram and routes are in `docs/context/03-architecture.md`. Exact versions on 2026-12-01 are in `docs/researches/2026-12-01-stack-versions.md`.
```

### Task 3.10: Full verification, HANDOFF update and phase 3 checkpoint

**Files:**
- Modify: `HANDOFF.md`, `docs/context/02-current-state.md`, `docs/context/07-roadmap.md`

- [ ] **Step 1: Run every check from a clean install**

```bash
cd "$REPO"
rm -rf node_modules out .next
npm ci
npm run check
npm test
npm run build
npm run e2e:local
npm audit --audit-level=high
```

If Biome reports only formatting differences (not lint rules) in files this plan wrote or the scaffold generated, run `npm run format` once and re-run `npm run check`. Never add suppression comments.

Expected:
- `npm run check`: Biome reports no errors, `tsc` prints nothing, then `public-safe check: N files, no violations`.
- `npm test`: `Test Files 4 passed (4)` and `Tests 15 passed (15)`.
- `npm run build`: exit code 0 and an `out/` folder containing `index.html`.
- `npm run e2e:local`: `1 passed`.
- `npm audit --audit-level=high`: exit code 0. If it reports high or critical issues, stop and show the owner the report. Do not run `npm audit fix --force`.

- [ ] **Step 2: Update `HANDOFF.md`** with these exact edits

- Progress Snapshot → `Bootstrap phases 0 to 3 are done. The Next.js scaffold builds as a static export, and check, unit tests and E2E pass. The next step is the Spectre session for SPEC-001.`
- Milestone `- [ ] Bootstrap phase 3: Next.js scaffold, toolchain, CI` → `- [x] Bootstrap phase 3: Next.js scaffold, toolchain, CI (2026-12-01)`
- Under Working Components, add: ``  - Next.js scaffold: placeholder page, static export to `out/`, `vercel.json` security headers, public-safe guard, CI workflow``
- Tests → `` `Passing (15 Vitest tests, 1 Playwright test) on 2026-12-01, Node <output of node -v>` `` (use the actual counts and the `node -v` output if they differ)
- Immediate Next Steps → replace the list with:
  `1. [ ] Spectre session with the owner for SPEC-001 site foundation (workflow 01).`
  `2. [ ] Owner answers the open items in docs/context/08-open-decisions.md before SPEC-002.`
- Known Blockers → `The repo is public (D03): never copy files from PortfolioWeb\Resume\ except the CV PDF and the portrait.`
- Session Log, add the row: `| 2026-12-01 | Owner + Claude Code | Phase 3 done: Next.js scaffold, Vitest, Playwright, CI, vercel.json headers. |`

- [ ] **Step 3: Update `docs/context/02-current-state.md`**: replace the App row's state with `Next.js 16 scaffold with one placeholder page; static export builds; check, unit tests and E2E pass (2026-12-01).`

- [ ] **Step 4: Update `docs/context/07-roadmap.md`**: set Bootstrap 2 and Bootstrap 3 to `Done 2026-12-01`, and SPEC-001 to `Next`.

- [ ] **Step 5: Re-run the guard after the doc edits**

Run: `cd "$REPO" && npm run check`
Expected: passes, as in Step 1.

- [ ] **Step 6: Checkpoint.** In Thai, show the owner the commands and their results (test counts, build, E2E, audit), and the next step (Spectre session for SPEC-001). Ask whether to commit.

- [ ] **Step 7: Commit (only if the owner says yes)**

```bash
cd "$REPO" && git add . && git status --short && git commit -m "chore: Next.js static-export scaffold, tests, CI (bootstrap phase 3)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Before committing, check that `git status --short` lists no `.env` file, no `out/`, no `node_modules/` and no `.csv`/`.xlsx`.

---

## Changes made during execution (2026-12-01)

Code review found gaps in Tasks 3.6–3.9; the fixes were applied in the repo and are the source of truth over the code blocks above:
- `scripts/check-public-safe.ts`: scans every non-binary file under `content/`, `src/` and `public/` (binary deny-list instead of a text allow-list), and skips paths that no longer exist on disk. Three more tests in `tests/public-safe.test.ts` (upper-case `.CSV`, a YAML file, a skipped PNG).
- E2E runs under the production headers: `scripts/write-serve-config.ts` turns `vercel.json` into `out/serve.json` before `serve` starts (tested in `tests/serve-config.test.ts`), and `e2e/smoke.spec.ts` checks the CSP header and fails on console errors such as CSP violations.
- `.github/workflows/ci.yml`: `actions/checkout` runs with `persist-credentials: false`.
- `docs/knowledges/code-standards.md`: the E2E line describes the production-header setup.
- Considered and not taken: `upgrade-insecure-requests` (would break E2E on http://127.0.0.1), `npm audit --omit=dev` (keeps the stricter audit, Security #1), an HTML Playwright report artifact (not needed yet).

## After this plan

Phase 4 starts with a Spectre session (workflow 01, `.gb-sdlc/agents/spectre.md`) to write `docs/specs/SPEC-001-site-foundation.md` with the owner. Its scope comes from the bootstrap design, sections 3, 4, 5.1, 6 and 7:
- i18n routing for `/en/` and `/th/`, and the `/` redirect;
- the layout, design tokens and fonts;
- the content schemas and loader with validation tests;
- dictionary key parity.

Then run `gb-plan`, `gb-execute` and `gb-verify`. SPEC-002 (pages and real content) follows the same way.
