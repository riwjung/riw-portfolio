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

Requires Node.js 26 (`.nvmrc`). Before running `npm run dev`, `npm run check`, `npm run build` or `npm run e2e:local`, copy `.env.example` to `.env.local` in the repository root. Next reads `NEXT_PUBLIC_SITE_URL` from this untracked file. Set it to the HTTPS origin used for canonical links, the sitemap and robots.txt. A single trailing slash is allowed.

```sh
npm ci
npm run dev        # http://127.0.0.1:3010/
npm run check      # Biome, tsc and the public-safe guard
npm test           # Vitest
npm run build      # static export to out/
npm start          # serve out/ with the vercel.json headers on http://127.0.0.1:3010/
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
| `images` | Removes metadata from the images in `public/images/projects/` |

No script changes cloud state. Deploying is an owner step (`docs/deployment.md`).

## Project images

Each project has a folder `public/images/projects/{slug}/`. Every PNG or JPEG in it appears on the site, sorted by file name (`01.jpg`, `02.jpg`, ...). The first one is the project card picture; the case-study page shows them all. A project without images keeps its category icon.

1. Copy the pictures into the project's folder. Only use screens without real data (D11): no names, employee numbers, emails, internal addresses, customer names or real records.
2. Run `npm run images` to remove metadata, then `npm run check`.
3. Optional: add a caption in the project JSON under `captions`, keyed by file name, for example `"captions": { "01.jpg": { "en": "...", "th": "..." } }`. Without one, the alt text is the project title and the image number.

## Project videos

Projects may include lightweight self-hosted MP4 walkthroughs under `public/videos/projects/{slug}/` (`01-short-name.mp4`, 720p H.264, `faststart`, stripped of metadata via FFmpeg `-map_metadata -1`, kept <= 2 MB) along with WebVTT caption tracks (`01-short-name.{en,th}.vtt`) for narrated videos. Add bilingual captions and an optional `muted` flag under `videos` in `content/projects/{slug}.json`.
