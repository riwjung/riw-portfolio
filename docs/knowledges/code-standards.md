# Code Standards (Living)

> One way of writing code in this project, enforced by tools. Agents follow this file; the first plan creates the toolchain if it is missing (guardrail 05). Prefer adding a lint rule over adding prose.

The toolchain already exists: bootstrap phase 3 installed it on 2026-12-01. Plans follow it and never re-bootstrap it.

## 1. Stack & Toolchain
| Stack | Linter / formatter | Type check | Check command |
| :--- | :--- | :--- | :--- |
| TypeScript, React (Next.js App Router), CSS (Tailwind v4) | Biome (`biome.json`: recommended rules, Next and React domains) | `tsc --noEmit` with `strict`, after `next typegen` | `npm run check` (`biome check . && next typegen && tsc --noEmit && node scripts/check-public-safe.ts`) |

## 2. Test Harness
- Unit runner: Vitest with jsdom and React Testing Library; command: `npm test`. Setup file: `tests/setup.ts` (jest-dom matchers, cleanup after each test).
- E2E runner: Playwright (Chromium) against the static build in `out/`, served by `serve` on 127.0.0.1:4010 with the production headers (`scripts/write-serve-config.ts` turns `vercel.json` into `out/serve.json`); the smoke test fails on page errors and console errors such as CSP violations. Command: `npm run e2e:local`. Only the `/(.*)` header source can be translated; any other source makes `toServeConfig` throw. `npm start` applies the same headers. Redirects in `vercel.json` do not apply locally.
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
