# AGENTS.md

Instructions for AI coding agents (Codex, Claude Code, others) working in this repo.

## Talk to the user in Thai

The user (project owner, maintains everything) prefers Thai in conversation. Code, comments, commit messages and docs are in English. User-facing copy on the website is in English and Thai (decision D04).

## What this repo is

The personal portfolio website of Sawettachat Suthum (Riw): one Next.js app, built as a static export and hosted on Vercel. The repo root is also the gb-sdlc root (decisions D01, D15). Remote: `origin` = https://github.com/riwjung/riw-portfolio (public), branch `main`.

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

```sh
npm ci
npm run dev        # http://127.0.0.1:3010/
npm run check      # Biome, tsc and the public-safe guard
npm test           # Vitest
npm run build      # static export to out/
npm run e2e:local  # build, then Playwright against out/ on port 4010
```

## Open items

See `docs/context/08-open-decisions.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
