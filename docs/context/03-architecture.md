# 03 · Architecture

Last reviewed: 2026-12-01

The locale routes and shared frame are implemented in SPEC-001a. The page bodies remain skeletons until SPEC-002.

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

## Routes

| Route | Page |
|---|---|
| `/` | Redirect to `/en/` (D04) |
| `/en/`, `/th/` | Home |
| `/{lang}/about/` | About |
| `/{lang}/projects/` | Projects heading |
| `/{lang}/projects/{slug}/` | Localized project title |

`trailingSlash: true` makes every route a folder with an `index.html`, so any static server can serve `out/`.

## Locale layout

The locale layout owns the document at each English and Thai page. Its static parameters come from `LOCALES`. The project route enumerates the slugs from `loadProjects()`. Both segments disable dynamic parameters. Page metadata comes from `buildPageMetadata` with a locale-less path.

The first focusable link targets `main#main`. The header renders the current language as text and links the other language to the matching page. Below 768 px a button opens the native popover. Escape returns focus to the button. Following a link or crossing into the desktop layout closes the open panel. The native menu control works before hydration.

The footer reads the validated profile at build time. Only split contact values and translated labels cross into ContactLinks. It assembles the email and phone links after hydration. A browser with scripting disabled sees a note at each contact and can still use the public profile links.

## Root fallback and unmatched URLs

SPEC-001a uses separate root layouts for locale pages and the local `/` redirect fallback. `global-not-found.tsx` imports its own Theme B stylesheet and fonts and emits the shared bilingual `404.html`. Vercel supplies the permanent root and trailing-slash redirects; the local static server uses a meta refresh. The five security headers remain in `vercel.json`.
