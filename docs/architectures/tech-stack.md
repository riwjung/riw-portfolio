# Tech stack

Last reviewed: 2026-12-01

| Layer | Choice | Decision |
|---|---|---|
| Runtime | Node.js 26 LTS (`.nvmrc`, `engines.node` `26.x`) | D07 |
| Framework | Next.js 16 App Router, React, TypeScript strict; `output: "export"`, `trailingSlash: true` | D01, D09 |
| Styling | Tailwind CSS v4 | D06 |
| Fonts | Committed woff2 files under root `fonts/`, loaded with `next/font/local`; Bai Jamjuree for display, IBM Plex Sans Thai for body, IBM Plex Mono for Latin labels with Plex Sans Thai for Thai glyphs; unedited `OFL.txt` and pinned-package `SOURCE.md` per family | D21, D28 |
| Lint and format | Biome | bootstrap standard |
| Tests | Vitest, React Testing Library, jsdom; Playwright | D08 |
| Accessibility | `@axe-core/playwright` dev dependency; serious and critical violations fail E2E; external Lighthouse CLI supplies mobile performance evidence | D19, SPEC-001a |
| Hosting | Vercel, static files; headers and redirect in `vercel.json` | D09, D10 |
| Script policy | `parse5` 8.1.1 parses script text and provides head offsets in the post-build step. Each exported page carries SHA-256 inline script hashes alongside the Vercel response CSP. [Script CSP](../knowledges/features/script-csp.md) | D24, D26, SPEC-001b |
| Data | JSON files in `content/`, validated at build time; no database | D01, D16 |
| Content validation | Zod 4 strict schemas for profile, projects and EN/TH dictionaries | SPEC-001a R23 to R29, D25 to D27 |
| CI | GitHub Actions `ci.yml` with jobs `check-and-test` and `e2e` | D03 |

The build diagram and routes are in `docs/context/03-architecture.md`. Exact versions on 2026-12-01 are in `docs/researches/2026-12-01-stack-versions.md`.
