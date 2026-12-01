---
id: SPEC-001a
title: "Site foundation"
status: COMPLETED # DRAFT | SPECTRE_REVIEW | APPROVED | IMPLEMENTING | COMPLETED
spectre_audit: PASSED # PENDING | PASSED
complexity: complex # many subsystems plus security tooling; confirmed by the owner on 2026-12-01
created_at: "2026-12-01"
updated_at: "2026-12-01"
parent_spec: "SPEC-001"
sub_specs: []
---

# Specification: Site foundation

## 1. Intent & High-Level Overview
SPEC-001a builds the frame that SPEC-002 fills with pages and real content. Visitors (recruiters, hiring managers, peers) get a bilingual site with working routes, a shared header and footer, the Theme B look, a CV download, contact channels and a styled 404 page. The owner gets validated content files: a mistake in the JSON fails the build instead of reaching visitors. The public-safe guard is widened before the first binary file (the CV) is committed.

Origin: SPEC-001 (roadmap), split by [D17](../decisions/D17.md). Graduates proto-spec **TODO-010**. TODO-009 is [SPEC-001b](./SPEC-001b-csp-hashes.md).

## 2. Research & Spikes (Linked)
- [Research: Site foundation spikes (menu, fonts, Vercel 404 and redirects, versions)](../researches/2026-12-01-site-foundation-spikes.md)
- [Research: Public-safe guard and file metadata](../researches/2026-12-01-public-safe-guard.md)
- [Research: Stack versions](../researches/2026-12-01-stack-versions.md)

## 3. Key Decisions (Linked)
- [D01: Static site, no backend](../decisions/D01.md) · [D04: English and Thai, `/` → `/en/`](../decisions/D04.md) · [D05: Theme B](../decisions/D05.md) · [D06: Tailwind CSS v4](../decisions/D06.md) · [D08: Vitest and Playwright](../decisions/D08.md) · [D09: Vercel, headers in `vercel.json`](../decisions/D09.md)
- [D11: Public-safe rewrite](../decisions/D11.md) · [D13: Public contact channels](../decisions/D13.md) · [D14: Personal projects](../decisions/D14.md) · [D16: Values from the static shape](../decisions/D16.md)
- [D17: Split and boundary with SPEC-002](../decisions/D17.md)
- [D18: Header, footer and 404 behaviour](../decisions/D18.md)
- [D19: Accessibility, browser and performance targets](../decisions/D19.md)
- [D20: Web CV without the home address](../decisions/D20.md)
- [D21: Committed fonts, styled 404, one URL per page](../decisions/D21.md)
- [D22: Mobile menu with the HTML popover, no UI library](../decisions/D22.md)
- [D23: Public-safe guard with an allowlist and a metadata check](../decisions/D23.md)
- [D25: Required site URL, English name, copy review](../decisions/D25.md)
- [D26: Decisions from the Spectre audit](../decisions/D26.md)
- [D27: Optional project period](../decisions/D27.md) (amendment after approval, 2026-12-01)

## 4. Behavioral Requirements (EARS Syntax)

### 4.1 Routing and languages
- **R1 (UBIQUITOUS)**: THE SYSTEM SHALL generate, at build time and only for the locales `en` and `th`, the pages `/{lang}/`, `/{lang}/about/`, `/{lang}/projects/` and `/{lang}/projects/{slug}/` for every project file.
- **R2 (UBIQUITOUS)**: THE SYSTEM SHALL set `<html lang>` to the page's locale, and every internal link SHALL end with a trailing slash.
- **R3 (EVENT-DRIVEN)**: WHEN a visitor requests `/` on Vercel, THE SYSTEM SHALL redirect with status 308 to `/en/` (`vercel.json`).
- **R4 (EVENT-DRIVEN)**: WHEN `/` is served without Vercel (for example by the local E2E server), THE SYSTEM SHALL serve a page that refreshes to `/en/` and shows a visible link to `/en/`. That page SHALL be `noindex` and SHALL NOT be listed in the sitemap.
- **R5 (EVENT-DRIVEN)**: WHEN a visitor requests a path without its trailing slash on Vercel, THE SYSTEM SHALL redirect to the trailing-slash form (`vercel.json` `trailingSlash: true`).
- **R6 (EVENT-DRIVEN)**: WHEN a visitor follows the language switch, THE SYSTEM SHALL open the same path in the other locale.
- **R7 (UNWANTED)**: IF a request names a locale other than `en` or `th`, or a project slug that has no file, THEN THE SYSTEM SHALL answer with the 404 page; no page is rendered at request time.

### 4.2 Header and mobile menu
- **R8 (UBIQUITOUS)**: THE SYSTEM SHALL show on every `/{lang}/…` page a header with: the logo (text "Riw" with an orange dot, linking to `/{lang}/`); the nav links About (`/{lang}/about/`), Projects (`/{lang}/projects/`) and Contact (`/{lang}/#contact`); the language switch "EN | TH", where the current locale is marked `aria-current` and is not a link; and the CV button linking to the file named by `profile.cv`.
- **R9 (UBIQUITOUS)**: THE SYSTEM SHALL make a "skip to content" link the first focusable element of every page.
- **R10 (STATE-DRIVEN)**: WHILE the viewport is narrower than 768 px, THE SYSTEM SHALL hide the inline nav and show a menu button (`popovertarget`) that opens a `popover` panel holding the nav links, the language switch and the CV button.
- **R10a (STATE-DRIVEN)**: WHILE the viewport is 768 px or wider, THE SYSTEM SHALL keep the menu panel hidden, even if it was open when the viewport widened.
- **R11 (EVENT-DRIVEN)**: WHEN the menu panel is open and the visitor presses Escape, THE SYSTEM SHALL close the panel and return focus to the menu button.
- **R12 (EVENT-DRIVEN)**: WHEN the visitor follows a link inside the open menu panel, THE SYSTEM SHALL close the panel.
- **R13 (STATE-DRIVEN)**: WHILE JavaScript is unavailable, THE SYSTEM SHALL still open and close the menu panel.

### 4.3 Footer and contact channels
- **R14 (UBIQUITOUS)**: THE SYSTEM SHALL show on every `/{lang}/…` page a footer with the email address, the phone number, LinkedIn and GitHub links, the LINE ID as text, and the line "© {build year} Sawettachat Suthum".
- **R15 (UBIQUITOUS)**: THE SYSTEM SHALL assemble the email address and the phone number in the browser from parts, and render them as `mailto:` and `tel:` links.
- **R16 (UNWANTED)**: IF the email address or the phone number appears as contiguous text in any file under `out/` (HTML, RSC payload, JavaScript, sitemap), THEN the build-output test SHALL fail.
- **R17 (STATE-DRIVEN)**: WHILE JavaScript is unavailable, THE SYSTEM SHALL show the no-JavaScript note in place of the email address and the phone number, and SHALL still show LinkedIn, GitHub and the LINE ID.
- **R18 (UBIQUITOUS)**: THE SYSTEM SHALL open links to other sites in a new tab with `rel="noopener noreferrer"`.

### 4.4 Skeleton pages
- **R19 (UBIQUITOUS)**: THE SYSTEM SHALL render each skeleton page with only its heading: home shows the name as `h1` and a section `id="contact"` headed "Contact"; About and Projects show their titles; a project page shows the project's title in the page locale.

### 4.5 Look and fonts
- **R20 (UBIQUITOUS)**: THE SYSTEM SHALL define the Theme B tokens of Appendix C as Tailwind CSS v4 theme values in one stylesheet. Components SHALL use the token utilities, never raw colour literals or Tailwind's default palette.
- **R21 (UBIQUITOUS)**: THE SYSTEM SHALL load Bai Jamjuree (display), IBM Plex Sans Thai (body) and IBM Plex Mono (labels, falling back to IBM Plex Sans Thai for Thai glyphs) from committed woff2 files through `next/font/local`, with Latin and Thai subsets only, only the weights used in `docs/reference/mockups/home-theme-mockup.html`, and each family's `OFL.txt` next to its files. The files SHALL be copied once from the `@fontsource/*` npm packages at pinned versions, and a `SOURCE.md` next to them SHALL record each package name and version. The packages are not runtime dependencies.
- **R22 (UNWANTED)**: IF any exported page references a font, script, style or image on another origin, THEN the build-output test SHALL fail.

### 4.6 Content and validation
- **R23 (UBIQUITOUS)**: THE SYSTEM SHALL read `content/profile.json`, `content/projects/*.json` and `content/dictionaries/{en,th}.json` at build time and validate each with a strict schema (unknown keys are errors).
- **R24 (UBIQUITOUS)**: The profile schema of this spec SHALL hold only the layout fields: `name` (string), `nickname` (string), `cv` (path under `public/`), `contacts` (`email`, `linkedin` https URL, `github` https URL, `line`, `phone`). SPEC-002 adds the page fields.
- **R25 (UBIQUITOUS)**: The project schema SHALL be the one in section 5.1 of the bootstrap design, with: both `en` and `th` non-empty in every bilingual value; `slug` in kebab-case, equal to its file name and unique; `period` optional ([D27](../decisions/D27.md)); when present, `YYYY-MM`, `YYYY-MM/YYYY-MM` (end not before start), or `YYYY-MM/present` for ongoing work; every `links[].url` an `https://` URL. How "present" is displayed ("Present" / "ปัจจุบัน") is SPEC-002, where periods are first shown.
- **R26 (UBIQUITOUS)**: The dictionaries SHALL have identical key sets and no empty values.
- **R27 (UNWANTED)**: IF a content file fails validation, THEN THE SYSTEM SHALL fail the build with a message that names the file and the field path.
- **R28 (UNWANTED)**: IF the file named by `profile.cv` does not exist under `public/`, THEN THE SYSTEM SHALL fail the build.
- **R29 (UBIQUITOUS)**: THE SYSTEM SHALL ship one project file, `maemorkratai-tarot` (Appendix B), and the profile values of Appendix B.

### 4.7 Metadata and SEO plumbing
- **R30 (UBIQUITOUS)**: THE SYSTEM SHALL give every page a title, a description, a self-referencing canonical URL and `hreflang` alternates for `en`, `th` and `x-default`, where `x-default` points to the `en` version of the same path.
- **R31 (UBIQUITOUS)**: THE SYSTEM SHALL generate `sitemap.xml` listing every `/{lang}/…` page with absolute URLs, and `robots.txt` that allows all crawlers and names the sitemap.
- **R32 (UNWANTED)**: IF `NEXT_PUBLIC_SITE_URL` is missing, is not an `https://` URL, or has a path, query or fragment beyond a single trailing `/`, THEN THE SYSTEM SHALL fail the build. A single trailing `/` is removed before use.
- **R32a (UBIQUITOUS)**: Local runs (`npm run dev`, `npm run build`, `npm run e2e:local`) SHALL read `NEXT_PUBLIC_SITE_URL` from an untracked `.env.local` copied from `.env.example`; `README.md` SHALL say so. There is no default value in code.

### 4.8 Not-found page
- **R33 (UBIQUITOUS)**: THE SYSTEM SHALL emit one styled `404.html` (Theme B tokens and fonts) that carries an English block (`lang="en"`) and a Thai block (`lang="th"`), each with a link to its home page (`/en/`, `/th/`).

### 4.9 Public-safe guard
- **R34 (UNWANTED)**: IF a file under `content/`, `src/` or `public/` contains a URL whose host, or an email address, is not in the committed allowlist (Appendix D), THEN `npm run check` SHALL fail.
- **R35 (UNWANTED)**: IF a file under `content/`, `src/`, `public/`, `docs/` (except `docs/reference/`) or a root `*.md` file contains a URL with the `http:` scheme, or a URL or email address whose host is single-label or ends in `.local`, `.lan`, `.corp`, `.internal`, `.intranet` or `.home`, THEN `npm run check` SHALL fail. These host rules apply only to hosts inside URLs and email addresses, not to other dotted words (for example the dictionary key `nav.home`). Loopback (`127.0.0.1`, `localhost`) and RFC 5737 documentation addresses are allowed in `docs/` and root `*.md` files; XML namespace URIs on the host `www.w3.org` are allowed everywhere.
- **R36 (UNWANTED)**: IF a committed PDF, PNG or JPEG file carries metadata (PDF Info or XMP, including inside compressed streams; PNG text, `eXIf` or `tIME` chunks; JPEG APP1, APP13 or COM segments), THEN `npm run check` SHALL fail.
- **R37 (UBIQUITOUS)**: THE guard SHALL report each failure as rule, file and line only, never the matched text.
- **R38 (UBIQUITOUS)**: Existing files that break the new rules SHALL be reworded, not exempted.

### 4.10 Quality bars
- **R39 (UNWANTED)**: IF axe reports a `serious` or `critical` violation on any page type (home, About, Projects, project page, 404) in either locale, THEN the E2E suite SHALL fail.
- **R40 (UBIQUITOUS)**: THE SYSTEM SHALL reach Lighthouse 90 or more in Performance, Accessibility, Best Practices and SEO on mobile, measured on the local static build until the first deploy.
- **R41 (UBIQUITOUS)**: THE SYSTEM SHALL keep every existing check green: `npm run check`, `npm test`, `npm run build`, `npm run e2e:local`, `npm audit --audit-level=high`, and both CI jobs.
- **R42 (UNWANTED)**: IF code uses `dangerouslySetInnerHTML`, THEN `npm run check` SHALL fail (Biome `security/noDangerouslySetInnerHtml` set to `error` explicitly in `biome.json`).
- **R43 (UBIQUITOUS)**: THE SYSTEM SHALL replace the default Next.js favicon with `src/app/icon.svg`: an orange (`#FF7A2F`) dot on an indigo (`#141B4D`) square. `src/app/favicon.ico` is removed.

## 5. Acceptance Criteria
- [ ] **AC1**: GIVEN a build WHEN listing `out/` THEN `en/`, `th/`, `en/about/`, `th/about/`, `en/projects/`, `th/projects/`, `en/projects/maemorkratai-tarot/` and `th/projects/maemorkratai-tarot/` each contain `index.html`, and no other locale folder exists.
- [ ] **AC2**: GIVEN `out/th/about/index.html` WHEN it is parsed THEN `<html lang="th">` is set, and every internal `href` ends with `/` (or `/#contact`).
- [ ] **AC3**: GIVEN the local E2E server WHEN a browser opens `/` THEN it lands on `/en/`, and the `/` page has `noindex` and a visible link to `/en/`.
- [ ] **AC4**: GIVEN `vercel.json` WHEN the unit test reads it THEN it has the redirect `/` → `/en/` with `permanent: true`, `trailingSlash: true`, and the five security headers unchanged. (The live 308 responses for `/` and `/en` are checked with `curl -I` on the first Vercel deployment, `docs/deployment.md` step 4.)
- [ ] **AC5**: GIVEN `/en/projects/maemorkratai-tarot/` WHEN the visitor clicks "TH" THEN the browser is on `/th/projects/maemorkratai-tarot/`, and "TH" is marked `aria-current` there and is not a link.
- [ ] **AC6**: GIVEN the build WHEN `/fr/` or `/en/projects/nope/` is requested from the local server THEN the 404 page is shown.
- [ ] **AC7**: GIVEN a 390 px wide viewport WHEN the visitor activates the menu button by keyboard THEN the panel opens with About, Projects, Contact, EN | TH and the CV button; WHEN Escape is pressed THEN it closes and focus is on the menu button; AND GIVEN the panel open at 390 px WHEN the viewport is resized to 1024 px THEN the panel is not visible and the inline nav is.
- [ ] **AC8**: GIVEN the open menu panel WHEN the visitor follows "Projects" THEN the Projects page is shown and the panel is closed.
- [ ] **AC9**: GIVEN JavaScript disabled in the browser WHEN the visitor opens the menu THEN the panel opens; AND the footer shows the no-JavaScript note in place of email and phone, and shows LinkedIn, GitHub and the LINE ID.
- [ ] **AC10**: GIVEN JavaScript enabled WHEN the footer renders THEN it has a `mailto:sawettachatsuthum@gmail.com` link and a `tel:` link for 088-267-6788.
- [ ] **AC11**: GIVEN the full `out/` folder WHEN the build-output test searches all files THEN neither `sawettachatsuthum@gmail.com` nor `088-267-6788` (nor its digits without dashes) appears anywhere.
- [ ] **AC12**: GIVEN any exported page WHEN the build-output test scans it THEN no `src`/`href` points to another origin except the allowed outbound links in the footer and the project's links, and those carry `target="_blank"` and `rel="noopener noreferrer"`.
- [ ] **AC13**: GIVEN the header WHEN the visitor clicks the CV button THEN the response for `/cv/Sawettachat_Suthum_CV.pdf` has status 200 and content type `application/pdf`.
- [ ] **AC14**: GIVEN a copy of `content/projects/maemorkratai-tarot.json` with `title.th` emptied WHEN the content loader runs (unit test) THEN it throws, and the message names the file and `title.th`.
- [ ] **AC15**: GIVEN a project file with an extra key, a bad `period` (`2026-13`, `2026-05/2026-01`, `2026-05/now`), an `http://` link, or a slug that differs from the file name WHEN the loader runs THEN each case throws a message naming the file and the field; AND `2026-05`, `2026-01/2026-05`, `2026-05/present` and a file with no `period` key are accepted.
- [ ] **AC16**: GIVEN `en.json` with a key that `th.json` lacks WHEN `npm test` runs THEN the dictionary test fails and names the key.
- [ ] **AC17**: GIVEN `profile.cv` pointing to a missing file WHEN the loader runs THEN it throws and names `profile.cv`.
- [ ] **AC18**: GIVEN `NEXT_PUBLIC_SITE_URL` unset, set to a URL with the `http:` scheme, or set to an `https` URL with a path (for example `/blog`) WHEN `npm run build` runs THEN the build fails with a message naming the variable; AND GIVEN the value with a single trailing `/` THEN the build succeeds and no generated URL contains `//` after the host.
- [ ] **AC19**: GIVEN `NEXT_PUBLIC_SITE_URL=https://riw-portfolio.vercel.app` WHEN the build finishes THEN `out/sitemap.xml` lists the 8 pages of AC1 with absolute URLs and not `/`; `out/robots.txt` names the sitemap; and `out/th/about/index.html` has a canonical `https://riw-portfolio.vercel.app/th/about/` plus alternates `en`, `th` and `x-default` (→ `/en/about/`).
- [ ] **AC20**: GIVEN `out/404.html` WHEN the unit test parses it THEN it links the site stylesheet, has one block with `lang="en"` and one with `lang="th"`, and links to `/en/` and `/th/`.
- [ ] **AC21**: GIVEN a fixture (built inside the test, not committed under `content/`) holding an `https` URL whose host ends in `.lan`, or an email address outside the allowlist, WHEN the guard runs (unit test) THEN it fails with the rule, file and line, and the output does not contain the matched text.
- [ ] **AC22**: GIVEN fixture files (a PDF with an Info dictionary inside a compressed object stream, a PDF with XMP, a PNG with a `tEXt` chunk, a JPEG with an APP1 segment) WHEN the metadata detector runs (unit test) THEN each fails; AND the same files without metadata pass.
- [ ] **AC23**: GIVEN the committed CV PDF WHEN `npm run check` runs THEN it passes the metadata check.
- [ ] **AC24**: GIVEN the build served locally WHEN axe runs on home, About, Projects, the project page and 404, in both locales THEN there is no `serious` or `critical` violation.
- [ ] **AC25**: GIVEN the local static build WHEN Lighthouse (mobile) runs on `/en/` and `/th/projects/maemorkratai-tarot/` THEN Performance, Accessibility and Best Practices each score 90 or more; AND GIVEN a Vercel deployment (preview or production) WHEN Lighthouse runs on the same pages THEN SEO also scores 90 or more. SEO is not judged locally, because the canonical URLs point to the production host. Scores are recorded in the verification report; if no deployment exists yet at verification, the SEO check moves to the deploy step in `HANDOFF.md`.
- [ ] **AC26**: GIVEN the finished change WHEN CI runs on the pull request THEN `check-and-test` and `e2e` pass, with `NEXT_PUBLIC_SITE_URL` set in the workflow.
- [ ] **AC27**: GIVEN any `/{lang}/…` page WHEN the visitor presses Tab once THEN the skip link is focused and visible; WHEN Enter is pressed THEN focus moves to the main content.
- [ ] **AC28**: GIVEN `/en/`, `/th/about/`, `/en/projects/` and `/th/projects/maemorkratai-tarot/` WHEN rendered THEN each shows the heading of R19 (the project page shows the Thai title), and the footer line reads "© {build year} Sawettachat Suthum".
- [ ] **AC29**: GIVEN the source tree WHEN the token test scans `src/` THEN colour literals (`#rgb`, `#rrggbb`, `rgb(`, `hsl(`, `oklch(`) appear only in the theme stylesheet and in `src/app/icon.svg` (R43), and no class uses Tailwind's default palette (for example `bg-blue-500`); AND the built CSS contains every value of Appendix C.
- [ ] **AC30**: GIVEN the build WHEN the build-output test lists font files THEN every font is a woff2 served from `/_next/` on the same origin, and each committed font family folder has its `OFL.txt` and a `SOURCE.md` naming the `@fontsource` package and version.
- [ ] **AC31**: GIVEN a component that uses `dangerouslySetInnerHTML` WHEN `npm run check` runs THEN Biome fails.
- [ ] **AC32**: GIVEN the build WHEN the build-output test reads `out/` THEN pages link `icon.svg`, there is no `favicon.ico`, and the SVG uses only `#FF7A2F` and `#141B4D`.

## 6. Scope Boundaries
- **In Scope**: everything in section 4; the new dependencies `zod` (4.x) and `@axe-core/playwright` (dev); updates to `vercel.json`, `.github/workflows/ci.yml`, `scripts/check-public-safe.ts` and its tests; docs and research notes reworded to pass the guard; the documentation task (feature doc, `docs/context/03-architecture.md`, `docs/context/05-content-model.md`, `docs/architectures/tech-stack.md`, `docs/knowledges/code-standards.md`).
- **Out of Scope** (D17): real page content (hero, stats, about text, resume, project cards and filters, case-study body, contact band); the other 15 projects; experience, education and skills schemas; the profile page fields; collection rules (exactly 6 highlights, cost-saving sum); the Open Graph image and real per-page titles and descriptions; the portrait. These are SPEC-002. CSP hashes are SPEC-001b. Analytics, dark mode and the rest stay in `TODO.md`.
- **Modular Split**: sibling [SPEC-001b](./SPEC-001b-csp-hashes.md), which runs after this spec.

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

---

## Appendix A: UI strings (owner approves at sign-off)

| Key | EN | TH |
|---|---|---|
| `nav.about` | About | เกี่ยวกับ |
| `nav.projects` | Projects | ผลงาน |
| `nav.contact` | Contact | ติดต่อ |
| `nav.menu` (menu button label) | Menu | เมนู |
| `nav.home` (logo label) | Riw, home | Riw หน้าแรก |
| `nav.language` (switch label) | Language | ภาษา |
| `nav.skip` | Skip to content | ข้ามไปที่เนื้อหา |
| `cta.cv` | Download CV | ดาวน์โหลด CV |
| `footer.contact` | Contact | ติดต่อ |
| `footer.email` | Email | อีเมล |
| `footer.phone` | Phone | โทรศัพท์ |
| `footer.linkedin` | LinkedIn | LinkedIn |
| `footer.github` | GitHub | GitHub |
| `footer.line` | LINE ID | LINE ID |
| `footer.noscript` | Turn on JavaScript to see this. | เปิด JavaScript เพื่อดูข้อมูลนี้ |
| `page.about` | About | เกี่ยวกับ |
| `page.projects` | Projects | ผลงาน |
| `meta.titleSuffix` | Riw | Riw |
| `meta.description` | Portfolio of Sawettachat Suthum (Riw), Senior Programmer: web apps, AI workflows and automation. | พอร์ตโฟลิโอของ Sawettachat Suthum (Riw) Senior Programmer งานเว็บแอป AI workflow และระบบอัตโนมัติ |
| `notFound.title` | Page not found | ไม่พบหน้านี้ |
| `notFound.body` | The page you are looking for does not exist. | ไม่มีหน้าที่คุณกำลังหา |
| `notFound.home` | Go to the home page | กลับไปหน้าแรก |
| `root.redirect` (`/` page link) | Continue to the site | เข้าสู่เว็บไซต์ |

## Appendix B: Content values

**`content/profile.json` (layout fields, D13, D25)**

| Field | Value |
|---|---|
| `name` | Sawettachat Suthum |
| `nickname` | Riw |
| `cv` | `/cv/Sawettachat_Suthum_CV.pdf` (file in `public/cv/`, from the owner's web CV, D20) |
| `contacts.email` | sawettachatsuthum@gmail.com |
| `contacts.phone` | 088-267-6788 |
| `contacts.linkedin` | https://www.linkedin.com/in/sawettachat-suthum-0685a8453/ |
| `contacts.github` | https://github.com/riwjung |
| `contacts.line` | ddriwdd |

**`content/projects/maemorkratai-tarot.json`** (facts from section 5.2 of the bootstrap design; the planner drafts the EN and TH copy from them, and the owner reviews it in SPEC-002, D25)
- `kind`: personal · `category`: web · `teams`: [] · `highlight`: true · `order`: 5 · `sourceItems`: []
- `period`: omitted. The owner chose not to show development dates for this project (D27).
- `tech`: Next.js 16, Cloudflare Workers, Rust, axum, Cloudflare D1, OpenAPI
- `impact`: `costSavingThbPerYear` null; label "Personal project" / "โปรเจกต์ส่วนตัว"
- `links`: the live site https://mmk-frontend-client.maemorkratai.workers.dev/reading/ (label "Live site" / "เว็บไซต์จริง"). The repository is private and is not linked.
- Copy facts: a Thai tarot reading website; daily reading and past/present/future spreads with a fourth card that expands the future; meanings come from a real reader and are never invented; a monorepo with a static-export client on Cloudflare Workers, an admin app, and a Rust + axum backend on Workers with D1; OpenAPI contracts between the parts; the spec-driven gb-sdlc workflow started there.

## Appendix C: Theme B tokens (D05, bootstrap design section 6)

| Token | Value | Use |
|---|---|---|
| `bg` | `#F5F6FB` | page background |
| `surface` | `#FFFFFF` | cards, bands |
| `panel` | `#ECEEF8` | card illustration panel |
| `line` / `line-strong` | `#DDE0EE` / `#B9BEDA` | borders |
| `text` | `#141B4D` | headings and body |
| `muted` | `#4B527E` | secondary text |
| `orange` | `#FF7A2F` | fills only (buttons, rings, markers, logo dot) |
| `orange-text` | `#C2410C` | orange text |
| `on-orange` | `#141B4D` | text on orange buttons |
| `indigo` | `#2D3BA8` | links |
| `band` | `#141B4D` | contact band background |

## Appendix D: Initial guard allowlist (D23)
- **Hosts**: `www.linkedin.com`, `github.com`, `mmk-frontend-client.maemorkratai.workers.dev`, `www.w3.org` (XML namespaces only).
- **Email addresses**: `sawettachatsuthum@gmail.com`.

## Appendix E: Inputs needed before planning (resolved on 2026-12-01)
1. **Web CV** (D20): `PortfolioWeb\Resume\Sawettachat_Resume_web.pdf`, outside the repo. It was exported on 2026-12-01 from the owner's full CV (`Sawettachat_Resume.docx`) with only the address paragraph removed, and the owner chose that source. During execution it is stripped with `qpdf --remove-info --remove-metadata` and copied to `public/cv/Sawettachat_Suthum_CV.pdf`. Nothing else from `Resume\` is read or copied.
2. **MaeMorKratai period**: none; `period` is omitted (D27).

## Appendix F: Values Spectre proposed; confirmed by the owner in the audit on 2026-12-01
- The mobile breakpoint is 768 px (Tailwind `md`); the mockup defines none.
- `x-default` points to the `en` version of the same path, not always to `/en/`.
- The CV button downloads the PDF (`download` attribute), to match its label "Download CV".
- Links to other sites open in a new tab.
- The copyright year is the build year.
