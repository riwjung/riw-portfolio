---
id: SPEC-001b
title: "Strict script CSP through per-page hashes"
status: COMPLETED # DRAFT | SPECTRE_REVIEW | APPROVED | IMPLEMENTING | COMPLETED
spectre_audit: PASSED # PENDING | PASSED
complexity: standard # one small, well-researched step; confirmed by the owner on 2026-12-01
created_at: "2026-12-01"
updated_at: "2026-12-01"
parent_spec: "SPEC-001"
sub_specs: []
---

# Specification: Strict script CSP through per-page hashes

## 1. Intent & High-Level Overview
The site's CSP allows inline scripts (`script-src 'unsafe-inline'`), because a static Next.js export inlines its hydration scripts and nonces need request-time rendering. That leaves no defence if a script is ever injected into a page. SPEC-001b makes the effective script policy strict: each exported page carries a meta CSP that allows only its own inline scripts, by hash. Visitors see no change; an injected inline script is blocked.

Origin: SPEC-001 (roadmap), split by [D17](../decisions/D17.md). Graduates proto-spec **TODO-009**. It runs after [SPEC-001a](./SPEC-001a-site-foundation.md), whose layout fixes the inline scripts.

## 2. Research & Spikes (Linked)
- [Research: CSP hashes for a static Next.js export](../researches/2026-12-01-csp-hashes.md)

## 3. Key Decisions (Linked)
- [D09: Vercel, headers in `vercel.json`](../decisions/D09.md)
- [D17: Split and boundary with SPEC-002](../decisions/D17.md)
- [D24: Strict script CSP through per-page meta hashes](../decisions/D24.md)
- [D26: Decisions from the Spectre audit](../decisions/D26.md)

## 4. Behavioral Requirements (EARS Syntax)
- **R1 (UBIQUITOUS)**: THE SYSTEM SHALL run a post-build step as part of `npm run build` that, for every HTML file under `out/`, computes the SHA-256 hash of each inline script and inserts `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'sha256-…' …">` as the first child of `<head>`.
- **R2 (UBIQUITOUS)**: The `vercel.json` header policy SHALL stay as it is, including `script-src 'self' 'unsafe-inline'`. Browsers enforce both policies, so the meta policy decides which inline scripts run.
- **R3 (EVENT-DRIVEN)**: WHEN a page loads, THE SYSTEM SHALL run its own inline scripts and same-origin scripts without CSP violations, and hydration and client navigation SHALL work.
- **R4 (UNWANTED)**: IF an inline script that is not part of the exported page is added at run time, THEN the browser SHALL block it.
- **R5 (UNWANTED)**: IF an exported HTML file has an inline script with an attribute other than `id`, or already has a meta CSP, THEN the post-build step SHALL fail the build and name the file.
- **R5a (STATE-DRIVEN)**: WHILE an exported HTML file has no inline script, THE SYSTEM SHALL insert the meta policy `script-src 'self'` with no hashes ([D26](../decisions/D26.md)).
- **R6 (UBIQUITOUS)**: `npm run e2e:local` SHALL build with `npm run build`, so the E2E suite runs against the hashed pages.
- **R7 (UBIQUITOUS)**: `style-src 'unsafe-inline'` SHALL stay, because the export emits inline styles. `'strict-dynamic'` SHALL NOT be used.
- **R8 (UBIQUITOUS)**: THE SYSTEM SHALL keep every existing check green: `npm run check`, `npm test`, `npm run build`, `npm run e2e:local`, `npm audit --audit-level=high`, and both CI jobs.

## 5. Acceptance Criteria
- [x] **AC1**: GIVEN `npm run build` WHEN it finishes THEN every `out/**/*.html` file has exactly one meta CSP as the first child of `<head>`, and the hashes in it are exactly the SHA-256 hashes of that file's inline scripts.
- [x] **AC2**: GIVEN the local E2E server WHEN the browser visits `/en/`, `/th/about/`, `/en/projects/maemorkratai-tarot/` and the 404 page THEN there is no console error or CSP violation, and following a nav link performs a client navigation.
- [x] **AC3**: GIVEN a loaded page WHEN the test injects a new inline `<script>` into the DOM THEN it does not run, and the browser reports a CSP violation for it.
- [x] **AC4**: GIVEN a fixture HTML file with `<script data-x="1">…</script>`, and one that already has a meta CSP WHEN the post-build step runs on each (unit test) THEN each run fails and names the file; AND GIVEN a fixture with no inline script THEN the step inserts `script-src 'self'` with no hashes and succeeds.
- [x] **AC5**: GIVEN a fixture HTML file whose inline scripts are known WHEN the post-build step runs THEN the inserted hashes match hashes computed independently in the test.
- [x] **AC6**: GIVEN `vercel.json` WHEN the unit test reads it THEN the header CSP is unchanged.
- [x] **AC7**: GIVEN `package.json` WHEN the unit test reads it THEN `build` runs the post-build step after `next build`, and `e2e:local` uses `npm run build`.
- [x] **AC8**: GIVEN the finished change WHEN CI runs on the pull request THEN `check-and-test` and `e2e` pass. [CI run on PR #3](https://github.com/riwjung/riw-portfolio/actions/runs/46677435638)

## 6. Scope Boundaries
- **In Scope**: the post-build step and its tests; the `build` and `e2e:local` scripts; E2E checks for AC2 and AC3; wording updates in `TODO.md` (TODO-009 becomes "enforce hashes through meta CSP"), `docs/decisions/D09.md` consequences, `docs/knowledges/code-standards.md`, `docs/architectures/tech-stack.md`; the documentation task.
- **Out of Scope**: removing `'unsafe-inline'` from the header itself (impossible without per-page headers); hashing styles; CSP reporting endpoints (no server, D01); analytics scripts (TODO-001 must revisit the meta policy).
- **Modular Split**: sibling [SPEC-001a](./SPEC-001a-site-foundation.md), which runs first.

## 7. Spectre Auditor Review & Sign-Off Checklist
- **Auditor**: Spectre (`.gb-sdlc/agents/spectre.md`)
- **Spectre Audit Verdict**: PASSED # PENDING | PASSED
- [x] **Zero Assumptions Verified**: No unconfirmed architectures, database models, or unspoken requirements. All human choices captured in `docs/decisions/`.
- [x] **Interrogation Audit**: Failure modes, network drops, timeouts, invalid payloads, concurrency, and permission checks probed and resolved.
- [x] **EARS Behavioral Syntax**: Requirements rigorously structured (Ubiquitous, Event-driven, State-driven, Unwanted behavior).
- [x] **Acceptance Testability**: Concrete GIVEN-WHEN-THEN scenarios; zero hand-waving or ambiguity.
- [x] **Scope Watchdog & Split-Spec Check**: Scope is razor-sharp and single-focus; excess complexity deferred to `OUT_OF_SCOPE.md` or `TODO.md`.
- [x] **Security Pre-Check**: Priority #1 Security and OWASP considerations validated.
- **Auditor Sign-Off**: Spectre (`PASSED` on 2026-12-01)
- **Human Sign-Off**: Riw (`APPROVED` on 2026-12-01)
