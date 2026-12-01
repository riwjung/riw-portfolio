# Project Roadmap & Proto-Spec Incubator (`TODO.md`)

> **The Proto-Spec Concept**:
> In `gb-sdlc`, task files strictly require full code and forbid in-code `// TODO: implement later` placeholders.
> However, during planning, execution, and code review, developers and agents frequently uncover insights, edge cases, refactorings, or architectural enhancements that are **worth not doing right now, but valuable to add later**.
>
> Rather than letting these ideas get lost or polluting active tasks, capture them here as **Proto-Specs** (Candidate Specs).
> When the project is ready for its next cycle, **Spectre** reviews this file and graduates high-value proto-specs into formal specifications (`docs/specs/<spec-name>.md`).

Next free ID: `TODO-009`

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

---

## 3. Graduated & Archived Proto-Specs

None yet.
