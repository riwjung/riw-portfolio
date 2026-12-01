# Project Roadmap & Proto-Spec Incubator (`TODO.md`)

> **The Proto-Spec Concept**:
> In `gb-sdlc`, task files strictly require full code and forbid in-code `// TODO: implement later` placeholders.
> However, during planning, execution, and code review, developers and agents frequently uncover insights, edge cases, refactorings, or architectural enhancements that are **worth not doing right now, but valuable to add later**.
>
> Rather than letting these ideas get lost or polluting active tasks, capture them here as **Proto-Specs** (Candidate Specs).
> When the project is ready for its next cycle, **Spectre** reviews this file and graduates high-value proto-specs into formal specifications (`docs/specs/<spec-name>.md`).

Next free ID: `TODO-013`

---

## 1. Proto-Spec Register

| ID | Title | Priority | Status | Discovered During | Graduated Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TODO-001` | Analytics | P2 | PROPOSED | Bootstrap design | - |
| `TODO-002` | Dark mode | P3 | PROPOSED | Bootstrap design | - |
| `TODO-003` | Contact form | P3 | PROPOSED | Bootstrap design | - |
| `TODO-004` | Admin editor for content | P3 | PROPOSED | Bootstrap design | - |
| `TODO-005` | Certificates section | P3 | PROPOSED | Bootstrap design | - |
| `TODO-006` | Custom domain | P3 | PROPOSED | Bootstrap design | - |
| `TODO-007` | Blog | P3 | PROPOSED | Bootstrap design | - |
| `TODO-008` | Video section | P3 | PROPOSED | Bootstrap design | - |
| `TODO-009` | Enforce script hashes through meta CSP | P2 | GRADUATED_TO_SPEC | Final bootstrap review | [SPEC-001b](docs/specs/SPEC-001b-csp-hashes.md) |
| `TODO-010` | Wider public-safe guard | P2 | GRADUATED_TO_SPEC | Final bootstrap review | [SPEC-001a](docs/specs/SPEC-001a-site-foundation.md) |
| `TODO-011` | Explicit Strict-Transport-Security header | P3 | PROPOSED | SPEC-001a OWASP audit | - |
| `TODO-012` | Next.js Windows segment export fix and Biome style hints | P3 | PROPOSED | SPEC-001a verification | - |

---

## 2. Active Proto-Specs

### [TODO-001] Analytics
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P2 (Medium)`
- **Why Not Now?**: Not needed to launch v1; it changes the CSP and needs a short privacy note.
- **Context & Problem Statement**: Success is measured by CV downloads and contact clicks, which v1 cannot count.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Vercel Web Analytics (cookieless), with custom events on the CV link and the contact buttons.
  - Add the analytics origin to `connect-src` in `vercel.json` and update `tests/vercel-config.test.ts`.
- **Graduation / Promotion Criteria**:
  - The site is live and the owner wants the numbers.

### [TODO-002] Dark mode
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D05)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: D05 chose one theme; a second theme doubles visual testing.
- **Context & Problem Statement**: The mockup's theme A (dark) exists and could be offered as an option.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Theme A tokens from `docs/reference/mockups/home-theme-mockup.html`; follow `prefers-color-scheme` with a toggle.
- **Graduation / Promotion Criteria**:
  - The owner asks for it after v1.

### [TODO-003] Contact form
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D01, D13)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: It needs a server endpoint, rate limiting and bot protection, which the static shape (D01) does not have.
- **Context & Problem Statement**: Visitors can only use mail, phone or social links.
- **Proto-Spec Sketch (Suggested Approach)**:
  - A serverless function or an external form service; decide `D-captcha` and data retention first.
- **Graduation / Promotion Criteria**:
  - The owner wants messages without visitors leaving the site.

### [TODO-004] Admin editor for content
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D16)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Content changes a few times a year; editing JSON is enough.
- **Context & Problem Statement**: The bootstrap standard (`docs/reference/project-bootstrap-standard.md`) plans a `frontend-admin`, which v1 does not need.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Revisit `D-shape`, `D-db` and `D-auth` together.
- **Graduation / Promotion Criteria**:
  - Content edits become frequent, or someone other than the owner edits content.

### [TODO-005] Certificates section
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: There is no certificate data yet.
- **Context & Problem Statement**: The reference site lists certificates on its About page.
- **Proto-Spec Sketch (Suggested Approach)**:
  - A `certificates.json` content file and a list on the About page.
- **Graduation / Promotion Criteria**:
  - The owner provides certificates.

### [TODO-006] Custom domain
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design (D10)
- **Priority**: `P3 (Low)`
- **Why Not Now?**: D10 uses `*.vercel.app`; buying a domain costs money.
- **Context & Problem Statement**: A custom domain looks more professional.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Price check first, owner approval, then DNS in Vercel and a new `NEXT_PUBLIC_SITE_URL`.
- **Graduation / Promotion Criteria**:
  - The owner approves a domain and its price.

### [TODO-007] Blog
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Not one of the v1 visitor goals.
- **Context & Problem Statement**: Write-ups could deepen project case studies.
- **Proto-Spec Sketch (Suggested Approach)**:
  - MDX files in `content/posts/`, statically generated.
- **Graduation / Promotion Criteria**:
  - The owner has at least three posts ready.

### [TODO-008] Video section
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Developer, bootstrap design
- **Priority**: `P3 (Low)`
- **Why Not Now?**: No public video content yet.
- **Context & Problem Statement**: The reference site has a video section; output from the AI video pipeline could fill one.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Embedded videos need CSP `frame-src` for the host; prefer self-hosted MP4 in `public/` if files are small.
- **Graduation / Promotion Criteria**:
  - The owner has public video links or files.

### [TODO-009] CSP without `'unsafe-inline'` scripts
- **Status**: `GRADUATED_TO_SPEC` → [SPEC-001b](docs/specs/SPEC-001b-csp-hashes.md) (2026-12-01). Research showed the header must keep `'unsafe-inline'`; per-page meta hashes enforce the strict policy (D24).
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Final bootstrap review (design section 7)
- **Priority**: `P2 (Medium)`
- **Why Not Now?**: The scaffold has one placeholder page; the inline hydration scripts that need hashing only settle once SPEC-001 builds the real layout.
- **Context & Problem Statement**: `vercel.json` allows `script-src 'self' 'unsafe-inline'` because a static App Router export inlines its hydration scripts. The design asks the research step to check whether build-time hashes are practical.
- **Proto-Spec Sketch (Suggested Approach)**:
  - In SPEC-001's research step, check whether the exported HTML's inline scripts are stable per build, and whether a post-build script can hash them into the CSP that `vercel.json` serves.
  - If it works: drop `'unsafe-inline'` from `script-src`, then update `tests/vercel-config.test.ts`. The E2E smoke test already fails on CSP violations.
  - If not: record why in `docs/researches/` and keep the current CSP.
- **Graduation / Promotion Criteria**:
  - Checked in SPEC-001's research step, whatever the result.

### [TODO-010] Wider public-safe guard
- **Status**: `GRADUATED_TO_SPEC` → [SPEC-001a](docs/specs/SPEC-001a-site-foundation.md) (2026-12-01), shaped by D23.
- **Discovered On**: 2026-12-01
- **Discovered By / During**: Final bootstrap review
- **Priority**: `P2 (Medium)`
- **Why Not Now?**: There is no real content yet; the current rules match the design.
- **Context & Problem Statement**: `scripts/check-public-safe.ts` flags only IPv4 addresses and ASP.NET Web Forms URLs under `content/`, `src/` and `public/`. It would miss internal URLs that use host names, CSV rows quoted in specs or plans, and metadata inside binary files such as the CV PDF and the portrait.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Also flag `http://` (non-https) URLs and internal domain strings; scan `docs/` except `docs/reference/`.
  - Strip metadata from the CV PDF and the portrait before committing them in SPEC-002 (for example `exiftool -all=`), and check that it is gone.
- **Graduation / Promotion Criteria**:
  - SPEC-001 or SPEC-002, before any real content or binary file is committed.

### [TODO-011] Explicit Strict-Transport-Security header
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: `gb-verify` / SPEC-001a OWASP Top 10 audit
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Vercel adds HSTS on HTTPS edge responses by default, and SPEC-001a required keeping the five baseline headers in `vercel.json` unchanged.
- **Context & Problem Statement**: `vercel.json` sets `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options` on `/(.*)`, while relying on Vercel's edge default for `Strict-Transport-Security`. Evaluating an explicit `Strict-Transport-Security` header documents the HSTS policy in version control.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Check the live Vercel `Strict-Transport-Security` response header after deployment.
  - Decide whether to define an explicit `Strict-Transport-Security` header with a reviewed `max-age` alongside domain hardening.
- **Graduation / Promotion Criteria**:
  - Reviewed after the initial Vercel deployment check or during `TODO-006` (Custom domain).

### [TODO-012] Next.js Windows segment export fix and Biome style hints
- **Status**: `PROPOSED`
- **Discovered On**: 2026-12-01
- **Discovered By / During**: `gb-verify` / SPEC-001a local Lighthouse and lint verification
- **Priority**: `P3 (Low)`
- **Why Not Now?**: Linux CI and Vercel static builds emit flat dotted segment files and are unaffected, and the 27 Biome `lint/style/useTemplate` diagnostics are informational hints that pass `npm run check`.
- **Context & Problem Statement**: On Windows, `next@16.4.6` static export emits nested `out/<route>/__next.$d$lang/__PAGE__.txt` paths because `collectSegmentPathsImpl` does not normalize backslashes before `convertSegmentPathToStaticExportFilename`, causing a 404 prefetch console error under local Windows Lighthouse (`errors-in-console`, Best Practices 96). Separately, `biome check .` logs 27 `lint/style/useTemplate` `info` hints across `scripts/check-public-safe.ts` and test files.
- **Proto-Spec Sketch (Suggested Approach)**:
  - Upgrade `next` once an upstream patch normalizes Windows path separators during static export, and verify zero console errors in local Windows Lighthouse runs.
  - Convert non-guard string concatenations to template literals where clean for zero-info Biome output.
- **Graduation / Promotion Criteria**:
  - An upstream `next` release resolves the Windows static-export segment path issue or a maintenance cleanup pass is scheduled.

---

## 3. Graduated & Archived Proto-Specs

- `TODO-009` → [SPEC-001b](docs/specs/SPEC-001b-csp-hashes.md) (2026-12-01). The entry stays in section 2 for its history.
- `TODO-010` → [SPEC-001a](docs/specs/SPEC-001a-site-foundation.md) (2026-12-01). The entry stays in section 2 for its history.
