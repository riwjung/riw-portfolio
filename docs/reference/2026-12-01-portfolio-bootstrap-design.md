# Riw Portfolio: Bootstrap Design

- **Date**: 2026-12-01
- **Status**: APPROVED by the owner on 2026-12-01, with these changes: repo in `riw-portfolio\`, CSV years corrected to 2026, all contact channels public, two personal projects added
- **Owner**: Sawettachat Suthum (Riw)
- **Inputs**: `project-bootstrap-standard.md` v1.0, the owner's CV (PDF), the owner's contribution CSV export (kept outside the repo), the owner's earlier portfolio PDF (graduation project only), reference site https://yanisa-poongthaisong.vercel.app/
- **Visual reference**: `docs/reference/mockups/home-theme-mockup.html` in the repo, theme B (light)

This document fixes the shape of the project before Phase 0 of the standard. During Phase 0 it moves to `docs/reference/` in the repo, and its decisions become decision files in Phase 1.

---

## 1. Goal and audience

A personal portfolio for recruiters, hiring managers and peers. A visitor must be able to:

1. Understand who Riw is and what he builds within about 10 seconds (hero, tagline, impact numbers).
2. Browse projects with their business impact, and open a case study for each.
3. Download the CV as a PDF.
4. Contact Riw by email, LinkedIn, GitHub, LINE or phone.
5. Read the whole site in English or Thai.

Content changes a few times a year. Success means CV downloads and contact clicks. Analytics are not part of v1 (section 11).

The page structure follows the reference site: one long home page with sections, plus About and Projects pages. It adds project case-study pages, which the standard lists for the portfolio.

## 2. Decisions taken with the owner on 2026-12-01

Each row becomes a decision file in Phase 1 (`docs/decisions/DNN.md`).

| ID | Decision |
|---|---|
| `D-shape` | **Static site.** One Next.js app, content kept as files in the repo, no database and no API in v1. The gb-sdlc root is the repo root. |
| `D-lang` | **Thai and English**, routes `/en/...` and `/th/...`. `/` always redirects to `/en/`. No browser-language detection. |
| `D-test` | **Vitest** for unit tests, **Playwright** for E2E. |
| `D-repo` | **Public** GitHub repository. |
| `D-domain` | `*.vercel.app` for now. A custom domain later needs no code change. |
| `D-theme` | **Theme B, light**: white and indigo ink with orange accents. One theme only, no dark mode in v1. |
| `D-content-source` | Project data comes from the CSV export of the "Major Contribution" sheet (21 items). |
| `D-disclosure` | Project text is **rewritten to be public-safe** (rules in section 5.3). **All cost-saving figures are shown**, per project and in total. |
| `D-contact` | Contact channels: email, LinkedIn, GitHub (`github.com/riwjung`), LINE and phone. All are public, including the phone number. No contact form. |
| `D-repo-location` | The repo lives in `C:\Users\sawettachats\Desktop\PortfolioWeb\riw-portfolio\`. `PortfolioWeb\Resume\` stays outside git. |
| `D-personal-projects` | Two personal projects are added: MaeMorKratai Center (tarot website) and an AI video pipeline (Claude + MCP + Blender + Higgsfield). |
| `D-gbsdlc` | **Full gb-sdlc framework** copied verbatim from the local clone of `riwjung/MaeMorKrataiCenter` (`backend/.gb-sdlc/`, `backend/.claude/skills/gb-*`) to the repo root. |

These follow from `D-shape` (confirmed by the owner on 2026-12-01, recorded as D16):

| ID | Proposed value |
|---|---|
| `D-admin` | Later. Content is edited as JSON files in the repo. |
| `D-media` | Images and the CV PDF are in-repo static files under `public/`. |
| `D-envs` | Vercel preview per pull request plus production from `main`. No database, so no database environments. |
| `D-captcha`, `D-fallback` | Not applicable (no form, no API). |
| `D-db`, `D-localdb`, `D-orm`, `D-auth` | Deferred until a backend exists. Recorded in `docs/context/08-open-decisions.md`. |

## 3. Architecture

### 3.1 Runtime shape

- Next.js (latest stable, App Router), React, TypeScript `strict`, built with `output: "export"` into plain static files (`out/`). Nothing runs on a server at request time.
- Hosted on Vercel as one project, Root Directory = repo root.
- `vercel.json` holds the security headers and the `/` → `/en/` redirect (permanent 308). Next.js `redirects()` and `headers()` do not apply to a static export.
- `trailingSlash: true`: every route is a folder with an `index.html` (for example `/en/about/`), so any static server can serve `out/`. All internal links and redirects use the trailing slash.
- `src/app/page.tsx` renders a fallback for `/`: a meta refresh to `/en/` plus a visible link. It is used when the static build is served without Vercel, for example in local E2E runs.
- Fonts are self-hosted through `next/font`: Bai Jamjuree for display, IBM Plex Sans Thai for body text, IBM Plex Mono for labels. All three cover Thai and Latin, and no font request goes to Google at runtime.
- Images are pre-sized files. `next/image` runs with `unoptimized: true`, because the export has no image optimizer.

Why static export: there is no runtime code to attack, nothing to patch on a server, and the site is the cheapest and fastest option. This serves all three priorities: Security #1, Low Technical Debt #2, Fast Implementation #3.

### 3.2 Repository location (decided: `D-repo-location`)

`C:\Users\sawettachats\Desktop\PortfolioWeb\Resume\` holds ID card scans, a house registration, a transcript and the raw CSV with internal company data. The repository is public, so it must never contain those files.

The repo is created in the clean subfolder `PortfolioWeb\riw-portfolio\`, so `Resume\` is outside git entirely. Only the files the site needs are copied in: the CV PDF and the portrait. The content JSON is written by hand from the CSV, and the CSV itself never enters the repo.

### 3.3 Layout

```
riw-portfolio/                      # repo root = Next.js app = gb-sdlc root
├── AGENTS.md  CLAUDE.md  GEMINI.md  README.md
├── HANDOFF.md  TODO.md
├── .gb-sdlc/                       # copied verbatim, project parts edited (standard 5.1)
├── .claude/skills/gb-plan|gb-execute|gb-verify/
├── .github/workflows/ci.yml
├── docs/
│   ├── README.md
│   ├── context/                    # 01-overview … 08-open-decisions, glossary
│   ├── decisions/                  # D01 … (section 2)
│   ├── specs/                      # SPEC-001 …, OUT_OF_SCOPE.md
│   ├── architectures/  knowledges/features/  researches/
│   ├── battlegrounds/  plans/  plan-records/
│   ├── reference/                  # bootstrap standard, this design, mockup
│   └── deployment.md
├── content/                        # source of truth for all site copy
│   ├── profile.json
│   ├── experience.json  education.json  skills.json
│   ├── projects/<slug>.json
│   └── dictionaries/en.json  th.json   # UI strings
├── public/
│   ├── cv/Sawettachat_Suthum_CV.pdf
│   └── images/                     # portrait, project illustrations, og image
├── src/
│   ├── app/
│   │   ├── page.tsx                # "/" fallback redirect
│   │   └── [lang]/
│   │       ├── layout.tsx  page.tsx  not-found.tsx
│   │       ├── about/page.tsx
│   │       └── projects/page.tsx  projects/[slug]/page.tsx
│   ├── components/                 # Header, Footer, Hero, StatsStrip, ProjectCard, ...
│   └── lib/
│       ├── content.ts              # load + validate content at build time
│       ├── schema.ts               # Zod schemas
│       └── i18n.ts                 # locales, dictionary loader, path helpers
├── tests/                          # Vitest
├── e2e/                            # Playwright
├── vercel.json
├── biome.json  tsconfig.json  package.json  .nvmrc  .env.example
└── .gitignore
```

`docs/api/` is not created, because there is no API and no external contract.

## 4. i18n

- Locales: `en` (default) and `th`. Every page is generated for both through `generateStaticParams`.
- UI strings live in `content/dictionaries/{en,th}.json`. The two files must have identical keys (a test enforces this).
- Content strings are `{ "en": "...", "th": "..." }` objects inside the content files.
- The language switch keeps the current path (`/en/projects/x` ↔ `/th/projects/x`).
- `<html lang>` follows the route. Each page outputs `hreflang` alternates for `en`, `th` and `x-default` (→ `/en/`).
- No i18n library. This uses the dictionary pattern from the Next.js docs, which means one dependency fewer.
- The owner reviews all Thai copy before release. Riw's Thai name is not invented: it appears only if the owner provides it.

## 5. Content model

### 5.1 Schemas (Zod, validated at build time; the build fails on invalid content)

```ts
type L = { en: string; th: string };                   // both non-empty

profile: {
  name: string; nickname: L; role: L; location: L;
  tagline: L; bio: L;
  photo: string; cv: string;                           // paths under public/
  facts: { label: L; value: L }[];
  stats: { value: string; label: L }[];
  contacts: { email: string; linkedin: string; github: string; line: string; phone: string };
}

experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
education:  { id: string; start: string; end: string | null; degree: L; school: L; note?: L }[]
skills:     { group: L; items: string[] }[]

project: {
  slug: string;                                        // unique, kebab-case
  title: L;
  kind: "work" | "personal" | "academic";
  category: "web" | "ai" | "iot" | "data" | "network";
  period: string;                                      // "2026-05" or "2026-01/2026-05"
  teams: string[];                                     // e.g. ["QM"], ["PE", "QE"]; [] for personal
  highlight: boolean;                                  // exactly 6 are true
  order: number;
  summary: L;                                          // one card paragraph
  problem: L; solution: L;                             // case-study body
  features: L[];
  tech: string[];                                      // owner supplies (open item)
  impact: { costSavingThbPerYear: number | null; label: L };
  links: { label: L; url: string }[];                  // public URLs only (https)
  sourceItems: number[];                               // CSV "Item" numbers, for traceability; [] if none
}
```

Category labels: Web apps · AI & automation · Hardware & IoT · Data & BI · Network.
Kind labels: Work · Personal project · Academic & early career. Cards show a "Personal" or "Academic" badge when `kind` is not `work`.

### 5.2 The 16 projects: 21 CSV items in 12 work projects, plus 2 personal and 2 academic

| # | Slug | Kind | Source | Category | Teams | Cost saving (THB/yr) | Home highlight |
|---|---|---|---|---|---|---|---|
| 1 | `document-creation` | work | CSV 19 | web | PE, QE | 5,600,000 | yes |
| 2 | `pdm-ai-chatbot` | work | CSV 20 | ai | IT, QM | TBA | yes |
| 3 | `rfid-garment-tracking` | work | CSV 1, 11 | iot | QM | 748,910 | yes |
| 4 | `change-management-portal` | work | CSV 16 | web | OP4 | 24,996 | yes |
| 5 | `maemorkratai-tarot` | personal | MaeMorKratai repo | web | | none | yes |
| 6 | `ai-video-pipeline` | personal | owner (open item) | ai | | none | yes |
| 7 | `xray-centralization-portal` | work | CSV 7, 15, 17, 21 | web | QM | 17,975 | |
| 8 | `elearning-center` | work | CSV 12, 13 | web | Company-wide | 23,164 | |
| 9 | `quality-bi-reports` | work | CSV 10 | data | QM | 149,278 | |
| 10 | `ai-inspection-sheet-update` | work | CSV 9 | ai | QM | 42,656.25 | |
| 11 | `event-e-coupon` | work | CSV 6, 18 | web | Company-wide | 60,000 | |
| 12 | `manufacturing-tools-improvements` | work | CSV 2, 8, 14 | web | QM | 37,593 | |
| 13 | `spare-part-online` | work | CSV 4 | web | QM | 29,150 | |
| 14 | `pdm-workflow-improvements` | work | CSV 3, 5 | ai | QM | 5,888.19 | |
| 15 | `medication-dispensing-app` | academic | graduation project, 2023 | web | Sansai Hospital | none | |
| 16 | `network-internship` | academic | internship, 2022 | network | MIS | none | |

The home page shows 4 work and 2 personal highlights. Visitors can click through to the live tarot site, which no internal work project allows. The X-Ray portal and the E-Learning Center appear on `/projects`. Changing a `highlight` flag swaps the selection without touching code.

Personal project facts:
- **MaeMorKratai Center** (แม่หมอกระต่าย): a Thai tarot reading website.
  - Customers draw cards for a daily reading or a past / present / future spread with a 4th card that expands the future.
  - Meanings come from a real reader and are never invented.
  - It is a monorepo: a Next.js 16 static-export client on Cloudflare Workers (Static Assets) with a Worker for Safari MP4 byte ranges; a Next.js 16 admin app (login and master-data editor); and a Rust + axum backend on Cloudflare Workers with D1. OpenAPI contracts sit between the parts, and the spec-driven gb-sdlc workflow that this portfolio also uses came from this project.
  - Live: https://mmk-frontend-client.maemorkratai.workers.dev/reading/
  - The GitHub repo `riwjung/MaeMorKrataiCenter` is **private** (HTTP 404 when signed out on 2026-12-01), so the site links only the live site unless the owner makes the repo public.
- **AI video pipeline**: video generation driven by Claude through MCP servers, with Blender and Higgsfield. The owner supplies what it produces, sample output links and the stack details (open item).

The cost savings in rows 1 to 4 and 7 to 14 sum to 6,739,610.44 THB/yr. This matches the CSV total (~6,739,610.44), which shows as "~6.7M" in the stats strip. The CSV's total label reads "Jan–May 2026 (11 projects)", but the figure covers all 15 costed items from Jan to Sep 2026. The site uses "Jan–Sep 2026".

### 5.3 Public-safe rewrite rules

Allowed: the company name (Hana Microelectronics, already on the CV), department abbreviations, sites (LPN1/LPN2), months, technologies, feature descriptions and cost-saving figures (`D-disclosure`).

Never published:
- internal IPs, hostnames and URLs (for example the `.aspx` equipment URL);
- DCC request numbers and internal form numbers;
- internal file names (for example the Excel tracking file name);
- employee names;
- screenshots that show real data;
- the raw CSV itself.

Project illustrations are drawn icons on a dotted panel, as in the mockup, not screenshots.

Data correction (owner confirmed on 2026-12-01): items 19 and 20 ("Sep,2027") and item 21 ("Sep,2028") are September 2026.

## 6. Pages

Visual language: the mockup, theme B. Design tokens:

| Token | Value | Use |
|---|---|---|
| `bg` | `#F5F6FB` | page background |
| `surface` | `#FFFFFF` | cards, bands |
| `panel` | `#ECEEF8` | card illustration panel |
| `line` / `line-strong` | `#DDE0EE` / `#B9BEDA` | borders |
| `text` | `#141B4D` | indigo ink, headings and body |
| `muted` | `#4B527E` | secondary text (6.9:1 on bg) |
| `orange` | `#FF7A2F` | fills only: buttons, rings, markers |
| `orange-text` | `#C2410C` | orange text such as labels and numbers (5.2:1) |
| `on-orange` | `#141B4D` | text on orange buttons (6.2:1) |
| `indigo` | `#2D3BA8` | links |
| `band` | `#141B4D` | contact band background |

| Route | Sections |
|---|---|
| `/[lang]` | Header (logo, nav, EN/TH switch, CV button) → Hero (name, tagline, CTAs, portrait) → Stats strip (21 projects, ~6.7M THB, 5 departments, Web · AI · RFID) → About teaser + quick facts → Resume (experience timeline, education, skill groups, CV download) → Highlight projects (6 cards, category filter) → Contact band → Footer |
| `/[lang]/about` | Long bio, portrait, quick facts, full education (including the exchange year and earlier schools), languages, hobbies (boxing, football, cooking), CV download |
| `/[lang]/projects` | All 16 projects, sorted by the `order` field. Filter tabs (client-side state): All · Web apps · AI & automation · Hardware & IoT · Data & BI · Personal · Academic. Category tabs filter on `category`; Personal and Academic filter on `kind` |
| `/[lang]/projects/[slug]` | Title, period, teams, kind and category badges, impact → Problem → What I built (features) → Tech → Links (live site and others, opened with `rel="noopener noreferrer"`) → back link. Previous and next project links |
| 404 | Localized not-found page with links home |

Contact details: the email address and phone number are assembled in the browser from parts. They never appear as plain text in the HTML, which cuts spam scraping. LINE appears as an ID (the owner decides whether to add a QR image).

SEO: per-page `metadata` (title, description, Open Graph, `hreflang` alternates), `sitemap.xml` and `robots.txt` generated at build time, and one static Open Graph image.

## 7. Security baseline (static)

- Headers in `vercel.json`, on every path:
  - CSP: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'`
  - `X-Frame-Options: DENY` (for older browsers that ignore `frame-ancestors`)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `'unsafe-inline'` for scripts is needed because a static App Router export inlines its hydration scripts and nonces need request-time rendering. The research step (`docs/researches/`) checks whether build-time hashes are practical. The risk stays low: the site accepts no user input and loads no third-party scripts.
- No secrets in the repo. `.env.example` holds only `NEXT_PUBLIC_SITE_URL`.
- CI runs `npm audit --audit-level=high`.
- Public-repo hygiene: the raw CSV and the `Resume/` folder never enter the repo (section 3.2). Content files contain only the rewritten public-safe text.

## 8. Testing

Vitest:
- Every content file parses and passes its Zod schema.
- Every `L` field has non-empty `en` and `th`.
- Slugs are unique, exactly 6 projects are highlights, and categories are valid.
- The cost-saving sum equals the stats strip value.
- The `en.json` and `th.json` key sets are identical.
- Render smoke tests for the main components (React Testing Library).

Playwright, against the static build served locally (`npx serve out`):
- `/` reaches `/en/`.
- The nav and anchors work.
- The language switch keeps the path.
- The project filter shows the right cards.
- Every project page renders.
- The CV link returns the PDF.
- No console errors.
- An axe accessibility check runs on each page type.

## 9. CI and deployment

- `.github/workflows/ci.yml`: `npm ci` → `npm run check` (Biome, `tsc --noEmit` and the public-safe guard `scripts/check-public-safe.ts`) → `npm test` → `npm run build` → Playwright job. It uses `concurrency` and `permissions: contents: read`, and pins Node through `.nvmrc`. No path filters, because there is one deployable.
- Fixed dev port: **3010** (`next dev --hostname 127.0.0.1 --port 3010`).
- Owner steps in Phase 6:
  1. Create the public GitHub repo.
  2. Add a branch ruleset on `main` that requires CI and blocks force pushes.
  3. Import the repo into Vercel (Root Directory = repo root) and set `NEXT_PUBLIC_SITE_URL`.
  4. Check the site on a phone and on Safari.

## 10. Bootstrap sequence (standard section 8, adapted to `D-shape`)

| Phase | Work | Checkpoint |
|---|---|---|
| 0 | `git init` in the repo folder, root files (`AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore`), `docs/README.md`, copy the standard, this design and the mockup into `docs/reference/` | yes |
| 1 | `docs/context/` (01, 02, 03, 05-content-model, 07, 08, glossary) and decision files for section 2 | yes |
| 2 | Copy gb-sdlc to the root, write `GEMINI.md`/`CLAUDE.md`/`AGENTS.md` notes, `HANDOFF.md` (INITIALIZED), `TODO.md`, `docs/specs/OUT_OF_SCOPE.md`, `config.yaml` | yes |
| 3 | `create-next-app` scaffold (TypeScript, App Router, `src/`, no ESLint), add Biome, Vitest, Playwright, `vercel.json`, scripts, `.nvmrc`, `.env.example`. `npm run check` and `npm run build` pass. Placeholder home page only | yes |
| 4 | `SPEC-001` site foundation through gb-sdlc: i18n routing, layout, design tokens, content schemas and loader, headers, CI. This replaces the backend infra spec of the standard | after each of spec, plan, execute, verify |
| 5 | `SPEC-002` pages and real content: home, about, projects, case studies. The owner reviews the EN and TH copy | same |
| 6 | Deploy (owner steps, section 9) | yes |

Nothing is committed, pushed or deployed unless the owner asks (standard section 0.5).

## 11. Out of scope for v1 (goes to `TODO.md`)

Admin editor or CMS, database, contact form, blog, analytics (Vercel Web Analytics is a candidate), dark mode, certificates section (no data yet), video section, custom domain.

## 12. Open items for the owner (needed by Phase 5, not by Phases 0 to 3)

1. Tech stack for each work project (the CSV has no tech column).
2. AI video pipeline: what it produces, sample output links, and the tools in the chain. The details are on another machine; the owner adds them after the repo is on GitHub. Until then the site shows the project with a "details coming soon" note.
3. MaeMorKratai repo: keep it private (live link only) or make it public so the site can link the code.
4. Confirm the values that follow from `D-shape` (section 2, second table).
5. Review all Thai copy before release (Phase 5).

Answered on 2026-12-01:
- Contacts: email `sawettachatsuthum@gmail.com`, phone `088-267-6788`, LinkedIn https://www.linkedin.com/in/sawettachat-suthum-0685a8453/, GitHub https://github.com/riwjung, LINE ID `ddriwdd`.
- Portrait: `Resume/RiwPic.png` (365×487 px).
