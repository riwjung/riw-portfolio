---
name: gb-verify
description: Verify an executed gb-sdlc plan against its spec, run the OWASP Top 10 audit, then archive the plan or route it back to planning. Use when the owner says "gb-verify", "verify the plan", or after gb-execute finishes all tasks. Not for planning or executing.
---

# gb-verify

Entry point for `.gb-sdlc/workflows/04-verification-audit.md`, using the preset `.gb-sdlc/agents/verifier.md` and `.gb-sdlc/guardrails/security-owasp.md`. Work at the repo root.

## 0. Before anything

1. Read `HANDOFF.md`, the spec, and every plan's `00_OVERVIEW.md`.
2. **Gate**: all tasks in all plans for this spec are ticked. If not, stop and point to `gb-execute`.

## 1. Verify (one agent)

Spawn one Agent with `models.verifier`: "Act as `.gb-sdlc/agents/verifier.md` for `docs/specs/<spec>.md`." It checks every acceptance scenario and every decision in `docs/decisions/`, and runs the OWASP Top 10 checklist.

Commands the verification must include:

```sh
npm ci
npm run check
npm test
npm run build
npm run e2e:local
npm audit --audit-level=high
```

**Project addition (2026-12-01):** the site is a static export. `npm run e2e:local` serves `out/` with the `vercel.json` headers (through `scripts/write-serve-config.ts`), so a CSP violation fails the smoke test. `vercel.json` redirects do not apply locally. For a change to `vercel.json`, the unit test in `tests/vercel-config.test.ts` must cover it, and the owner checks the deployed preview with `curl -I <preview-url>/en/`. Record what was checked.

## 2. Outcome

- **FAIL**: write `docs/plans/<plan>/failure-feedback.md`, set `HANDOFF.md` status `BLOCKED` with next step "re-plan", and tell the owner. Next is `gb-plan` for the failed part.
- **PASS**: write `docs/plans/<plan>/security-audit.md`; move each `docs/plans/<plan>/` to `docs/plan-records/<plan>/` (keep the estimate and audit files with them); log non-blocking suggestions in `TODO.md`; set `HANDOFF.md` status `IDLE` with the new capabilities; mark the spec `COMPLETED`.

## 3. Report

Tell the owner in Thai what passed, what was logged for later, and that the change is ready for a pull request. Vercel builds a preview for the pull request; production deploys when the owner merges into `main`.
