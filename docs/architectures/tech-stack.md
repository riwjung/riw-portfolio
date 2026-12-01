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
