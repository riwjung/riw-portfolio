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
