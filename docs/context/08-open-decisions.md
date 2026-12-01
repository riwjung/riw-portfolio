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

## Not applicable until a backend exists

`D-db` (Postgres provider), `D-localdb`, `D-orm`, `D-auth`, `D-captcha`, `D-fallback` from the bootstrap standard are not applicable (D16). They become relevant only if TODO-003 (contact form) or TODO-004 (admin editor) graduates to a spec.
