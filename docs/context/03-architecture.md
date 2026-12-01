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
