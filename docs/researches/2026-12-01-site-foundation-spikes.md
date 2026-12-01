---
id: RES-002
topic: "SPEC-001 site foundation: mobile menu, fonts, Vercel static 404 and redirect, zod and axe versions"
status: COMPLETED
created_at: "2026-12-01"
investigator: "Researcher"
target_spec: "docs/specs/SPEC-001.md (site foundation)"
---

# Research Spike: SPEC-001 site foundation

## 1. Executive Summary & Recommendation for Spectre

Ranked by Security #1, Low Tech Debt #2, Speed #3.

1. **Mobile menu**: use the HTML `popover` attribute with `popovertarget` (option a), plus one tiny client enhancer that closes the popover after a link click (needed with `next/link` soft navigation, see 3.1). All three options are CSP-neutral (no inline handlers, no new dependency), so the decision is tech debt and behaviour. Popover works with JavaScript off, gives Escape, light dismiss and focus return for free, and is supported by every target browser. Fall back to a React state component (option c) only if the owner does not want to depend on an API that is Baseline "newly available" until about mid-2027. Reject `<details>` for the nav.
2. **Fonts**: use `next/font/local` with committed woff2 (Latin + Thai subsets only). `next/font/google` does self-host (no request to Google from the browser, `font-src 'self'` holds), but the build downloads from Google and **fails** when offline. Local files give reproducible builds. **IBM Plex Mono has no Thai glyphs**, so the mono stack must fall back to IBM Plex Sans Thai for Thai text. This contradicts the requirement "all must cover Thai + Latin" and the owner should be told.
3. **Vercel**: `out/404.html` is served with status 404 for unmatched paths (Vercel docs). The redirect form `{ "source": "/", "destination": "/en/", "permanent": true }` gives 308. **`vercel.json` currently has no `trailingSlash`; add `"trailingSlash": true`**, otherwise `/en` and `/en/` both serve 200 (duplicate content). A root `app/not-found.tsx` next to a root layout in `app/[lang]/layout.tsx` builds, but the emitted 404.html is an unstyled shell with no `lang`. To get a styled, bilingual 404 use `app/global-not-found.tsx` with `experimental.globalNotFound: true`. It is experimental, so it is a tech-debt flag. `<html lang>` per locale works (verified).
4. **Versions**: `zod` 4.6.7 and `@axe-core/playwright` 4.14.1 (axe-core 4.14.1). Both ran in the spike with Playwright 1.65.1 and Node 26. Use `z.prettifyError` / `z.flattenError` / `z.treeifyError`, not `.format()` / `.flatten()` / `.errors`.

## 2. Research Intent & Live Web Search Queries

- **Objective**: remove unknowns for SPEC-001: hamburger approach, font delivery, Vercel static 404/redirect behaviour, versions of zod and axe.
- **Live web searches / fetches** (2026-12-01): `HTML popover attribute Baseline widely available caniuse`; `disclosure navigation pattern vs menu button ARIA site navigation hamburger accessibility recommendation`; `Vercel static deployment custom 404.html status code 404 unknown path outputDirectory`; `popover attribute navigation menu accessibility concerns not a menu role hamburger popover screen reader`; `@axe-core/playwright AxeBuilder withTags wcag22aa wcag2aa violations impact serious critical`. Fetched pages: web.dev popover Baseline post, MDN Popover API "Using", MDN details, Adrian Roselli "Disclosure Widgets", caniuse popover, Vercel docs (redirects, custom 404 pages, vercel.json), zod.dev (changelog, error formatting), Google Fonts metadata JSON, google/fonts GitHub METADATA/OFL, npm registry.
- **Local docs read**: `node_modules/next/dist/docs/01-app/` (`not-found.md`, `layout.md`, `route-groups.md`, `static-exports.md`, `font.md`).
- **Spikes** (copy of the repo outside the repo, Next 16.4.6, Node 26.14.0, Playwright 1.65.1, Chromium only): popover behaviour, static export with `[lang]` root layout, root vs global not-found, `next/font/google` build and offline failure, zod and axe.

## 3. Current State of the Art & Findings

### 3.1 Mobile hamburger menu

**Browser support, target browsers = last 2 versions of Chrome, Edge, Firefox, Safari macOS + iOS**

| Feature | Chrome | Edge | Firefox | Safari macOS | Safari iOS | Baseline |
|---|---|---|---|---|---|---|
| `popover` / `popovertarget` | 114 | 114 | 125 | 17.0 | 17.0 | Newly available since 2025-01-27 |
| `<details>` / `<summary>` | old | old | old | old | old | Widely available since Jan 2020 (MDN) |

Sources: caniuse popover (first versions, global usage 93.95%); web.dev "The Popover API is now Baseline Newly available" (Baseline date 2025-01-27; an April 2024 announcement was premature because iOS did not close an open popover on a tap outside, fixed in Safari 18.3). All last-2 versions of the target browsers are far above these minimums. The "widely available" label is expected about 30 months after the newly-available date, i.e. around July 2027 (my inference from the usual Baseline rule, not a published date).

| Aspect | (a) `popover` + `popovertarget` | (b) `<details>/<summary>` | (c) React client component with state |
|---|---|---|---|
| Keyboard | Button, Enter/Space; Tab goes into the popover next | Summary is focusable, Space/Enter toggles | Whatever we code |
| Escape closes | Yes, built in (`auto` popover) | **No** (MDN, Roselli); needs JS | Must code it |
| Focus returns to trigger | Yes on keyboard close (MDN) | No | Must code it |
| `aria-expanded` | Implicit via `popovertarget` (MDN "Using the Popover API"). Not seen in Playwright's aria snapshot, so not confirmed with a real screen reader | Native expanded state on summary; screen reader output varies (VoiceOver "summary", TalkBack "disclosure triangle", skipped in TalkBack+Firefox, iOS VoiceOver issues; Roselli) | Set by us; easy to get wrong |
| Light dismiss (tap outside) | Yes (iOS fixed in Safari 18.3) | No | Must code it |
| JavaScript off / before hydration | **Works** (spike: opens on Enter, closes on Escape, focus back on the button, with `javaScriptEnabled: false`) | Works | Button does nothing until hydration; links stay hidden on mobile unless we add a fallback |
| CSP (`script-src 'self' 'unsafe-inline'`) | No script needed, no inline handler | No script needed | Next.js bundles are `'self'`; Next inlines bootstrap scripts, so `'unsafe-inline'` stays required for all options anyway (seen in the exported HTML) |
| Code | About 10 lines JSX + CSS | About 10 lines + CSS; desktop layout is awkward (the nav must be open on desktop) | About 30-40 lines (state, Escape, outside click, focus return, close on route change) plus tests |
| React 19 / TS | `@types/react` 19.3.3 types `popover`, `popoverTarget`, `popoverTargetAction`; the spike built and type-checked under `tsc` strict. `command`/`commandfor` are **not** in the types | Plain JSX | Plain |

**Guidance from accessibility sources**: the WAI-ARIA APG "Disclosure Navigation" example, Roselli and Deque all prefer a disclosure pattern (button with `aria-expanded` revealing a list of links inside a labelled `<nav>`) for site navigation, not `role="menu"`/`menubar`, which are for application menus (Hidde de Vries: "menu is for a list of actions, not a list of links"). The APG examples carry a "not for production" warning. A popover does not change the element's role (de Vries), so `<nav aria-label="Main">` inside `<ul>` is correct and no `role` is needed.

**What browsers do and do not do for popover** (de Vries and O'Hara, "On popover accessibility", published 2024-03-21, updated 2025-03-15): `aria-expanded` is set on a `popovertarget` invoker in Chrome, Edge, Firefox and Safari (not when script opens the popover); focus returns to the invoker when the popover closes with focus inside it, in all four; on desktop the popover content is placed in the tab order right after the invoker. Safari does not set `aria-details` or the fallback `group` role (the others do). Browsers do **not** move focus into the popover on open, do not label it (we use `aria-label` on the `<nav>`), and do not add a role (a `<nav>` already has one).

**Known caveats to put in the spec**
- **Soft navigation (inference, not tested in a browser)**: the header lives in the layout, which Next.js does not remount on `next/link` navigation. An open popover (and an open `<details>`) would stay open after the user taps a link. Fix: a tiny client component that calls `hidePopover()` on link click or on `usePathname()` change, or plain `<a>` (full page load, no prefetch). Option (c) covers this by its own state.
- **Desktop layout (not tested)**: the UA rule hides `[popover]:not(:popover-open)`; author CSS should win and can show the same `<nav>` inline at desktop width, with the button hidden. Needs a Playwright check at desktop and mobile widths.
- **Top layer**: a popover sits in the top layer; mixing it with `position: fixed` modals can stack badly (Roselli, DEV post, July 2026). We have no modals.
- **Focus out**: nothing closes the popover when focus tabs out of it (DEV post). Acceptable, or add `focusout` in the same enhancer.

### 3.2 Fonts

**Google Fonts metadata (fonts.google.com/metadata/fonts, fetched 2026-12-01) and Next 16.4.6 `font-data.json`**

| Family | Weights | Styles | Subsets | Thai? | Variable? | Licence |
|---|---|---|---|---|---|---|
| Bai Jamjuree (display) | 200-700 | normal, italic | latin, latin-ext, thai, vietnamese | Yes | No (static weights) | OFL |
| IBM Plex Sans Thai (body) | 100-700 | normal | latin, latin-ext, thai, cyrillic-ext | Yes | No | OFL |
| IBM Plex Mono (labels) | 100-700 | normal, italic | latin, latin-ext, cyrillic, cyrillic-ext, vietnamese, symbols2 | **No** | No | OFL |

Licences: google/fonts `METADATA.pb` says `license: "OFL"` for all three; OFL.txt headers: Bai Jamjuree (c) 2018 Cadson Demak; IBM Plex (c) IBM Corp., Reserved Font Name "Plex". `@fontsource/*` 5.3.0 packages are `OFL-1.1`. Committing woff2 is allowed; keep the OFL text next to the files and do not rename or modify the Plex files (the Reserved Font Name clause).

**`next/font/google` facts (docs `font.md` + spike build)**
- CSS and font files are fetched at **build time** and emitted into `_next/static/media`. The built `out/` contains no `googleapis`/`gstatic` reference, so `font-src 'self'` holds.
- Build network: `fetch-css-from-google-fonts.js` retries 3 times, then fails. Spike with `HTTPS_PROXY` pointing at a dead port: `next build` exits **1**, message "Failed to fetch IBM Plex Mono from Google Fonts ... self-host the font with next/font/local". In `next dev` it falls back to a local font with a 3 s timeout. So CI and Vercel builds depend on fonts.googleapis.com / fonts.gstatic.com being reachable, and the font bytes are whatever Google serves that day (not pinned in git).
- Emitted size (spike: Bai Jamjuree 500+700, Plex Sans Thai 400/500/600, Plex Mono 400/500): each woff2 about 8-14 KB per script subset per weight, split by `unicode-range` so unused subsets are not downloaded. By default Next preloaded **12 files, about 125 KB**, including the Thai subset on `/en/`. Use `preload: false` for secondary weights/subsets, or limit weights.
- `display: 'swap'` is the default; Next generates a size-adjusted fallback `@font-face` (Arial) to reduce layout shift.
- `subsets` on `next/font/google` only controls preloading; the CSS still lists every subset the family has, loaded lazily.

**`next/font/local`**: `src` paths relative to the calling file, `weight`, `style`, `display`, `preload`, `variable`, `adjustFontFallback` supported; no `subsets` option (you choose which files to ship). `@fontsource` woff2 files (5.3.0) for the Latin and Thai subsets are 9-18 KB each (for example `bai-jamjuree-thai-500` 9.7 KB, `ibm-plex-sans-thai-latin-500` 18.5 KB, `ibm-plex-mono-latin-400` 14.7 KB). Four weights of Bai Jamjuree or Plex Sans Thai x 2 subsets stay under about 150 KB; pick 2-3 weights per family. A fourth option is `@fontsource` CSS imports (extra npm dependency, no build network, but generates `@font-face` with its own `unicode-range` handling).

**Tailwind v4 integration** (Next docs): set `variable: "--font-xyz"` on each font, put `xyz.variable` on `<html>`, then in `globals.css`:
`@theme inline { --font-display: var(--font-bai); --font-sans: var(--font-plex-thai); --font-mono: var(--font-plex-mono); }`. Use **different** names for the next/font variable and the Tailwind token (my first spike used the same name for both, which is a self-reference: avoid it). Mono stack must be `var(--font-plex-mono), var(--font-plex-thai), ui-monospace, monospace` so Thai text inside labels falls back per glyph to a Thai-capable face.

### 3.3 Vercel static hosting, `output: "export"`, `trailingSlash: true`

- **(a) 404**: Vercel docs "Custom 404 Pages" (updated 2026-11-17): a `404.html` at the root of the output directory is served "with a 404 status code for every request that doesn't match another file and doesn't start with `/api`". No config needed. Next 16.4.6 emitted `out/404.html` in the spike. I did **not** deploy, so the live status for `/th/nope/` is documented behaviour, not observed. A local `serve` also returned 404 for `/th/nope/` and `/th/nope`, but that is not Vercel.
- **(b) Redirect**: Vercel docs (vercel.json `redirects`, updated 2026-08): `permanent: true` means status **308**, `false` means 307. `{ "source": "/", "destination": "/en/", "permanent": true }` is the documented form. Redirects run before the filesystem check. The destination already ends in `/`, so no second hop. Interaction with trailing slash: vercel.json `trailingSlash` default is `undefined` = "both `/about` and `/about/` serve the same content without redirecting... not recommended" (duplicate content). `trailingSlash: true` redirects `/about` to `/about/` with 308, and does not touch paths with a file extension. **Recommendation: add `"trailingSlash": true`** (the repo's `vercel.json` has only `headers`). With it, an unknown `/th/nope` should hop 308 to `/th/nope/` and then 404 (my reading of the docs, not observed). Also note 308 is cached by browsers: only use `permanent: true` once `/en/` as the default is final; use `false` (307) while still deciding. Redirects also should be case-checked: a `vercel.json` with redirects makes matching case-sensitive.
- **Side effects to know**: the export also emits `out/404/index.html` and `out/_not-found/index.html`, so `/404/` and `/_not-found/` return **200** with 404 content (Next adds `noindex`). Minor soft-404; can be left or blocked later. The `/` path has no `index.html` in `out/` when there is no `app/page.tsx`, so the redirect rule is what serves `/` (also needed locally: `serve` config must mirror it).
- **(c) Root not-found with `[lang]` root layout** (Next docs `not-found.md`, `layout.md`; spike):
  - Next supports a root layout under a dynamic segment (`app/[lang]/layout.js`), with no `app/layout.js`; dynamic segments before the root layout are "root params" (`next/root-params`, not tested).
  - **Spike A**: `app/not-found.tsx` (no `app/layout.tsx`) builds and writes `out/404.html`, but the HTML is `<html>` with no `lang`, no CSS link, no fonts: Next wraps it in a default shell because there is no single root layout.
  - **Spike B**: `app/global-not-found.tsx` with `experimental: { globalNotFound: true }` in `next.config.ts` (docs: introduced v15.4.0, experimental; "useful when ... your root layout is defined using top-level dynamic segments"). Output: `out/404.html` has `<html lang="en">`, the imported `globals.css` stylesheet, and the content we wrote. It must return a full `<html>` document and import CSS/fonts itself. It supports `metadata`, and Next injects `noindex`.
  - Bilingual page: set `<html lang="en">` and put `lang="en"` / `lang="th"` on each block (verified in output). WCAG 3.1.2 (language of parts) is then met.
  - Option without the experimental flag: none found that gives lang + styling for a `[lang]`-rooted app. If the owner rejects `experimental.globalNotFound`, the fallback is the unstyled root `not-found.tsx` (fails the design) or restructuring to a normal `app/layout.tsx` with fixed `lang` (wrong for `/th/`).
- **(d) `<html lang>` per locale**: `app/[lang]/layout.tsx` with `generateStaticParams()` returning `en` and `th`, `dynamicParams = false`, `params: Promise<{ lang: string }>`. Verified in output: `out/en/index.html` has `<html lang="en">`, `out/th/index.html` and `out/th/about/index.html` have `<html lang="th">`. Static export requires `generateStaticParams` (dynamic routes without it are unsupported, see `docs/researches/2026-12-01-stack-versions.md`). Remember to validate `lang` against a supported list when typing `params`.

### 3.4 Versions (npm registry, 2026-12-01)

| Package | Version | Licence | Notes |
|---|---|---|---|
| `zod` | **4.6.7** (latest; v4.0.0 released 2025-07-09; package modified 2026-10-12) | MIT | `canary` 4.5.0..., `beta` 4.1.13-beta.0 are not `latest` |
| `@axe-core/playwright` | **4.14.1** (modified 2026-11-24) | MPL-2.0 | depends on `axe-core ~4.14.1`; peer `playwright-core >= 1.0.0` |
| `axe-core` | 4.14.1 | MPL-2.0 | |
| `@playwright/test` (already pinned `^1.65.1`) | 1.65.1 | | |

- **zod 4 and Next/React**: zod has no React or Next dependency. In the spike it ran under Node 26.14. I did not import it inside a `next build` run (build-time content validation would run in a Node script or a server module, so no compatibility risk is expected, but it is unverified in Next).
- **Breaking changes that matter for content validation** (zod.dev v4 changelog): `.format()` / `.flatten()` deprecated, `.formErrors` / `.errors` removed (use `.issues`); `message` param deprecated in favour of `error`; `invalid_type_error`/`required_error` dropped; string formats moved to top level (`z.email()`, `z.url()`, `z.uuid()` now strict RFC 9562, `z.guid()` for loose); `.strict()` / `.passthrough()` deprecated for `z.strictObject()` / `z.looseObject()`; `z.record()` needs two arguments; `.default()` must match the output type (`.prefault()` for the old behaviour); `z.nativeEnum` deprecated for `z.enum`.
- **Error formatting** (spike output with zod 4.6.7): `z.prettifyError(err)` prints one block per issue with `→ at slug` paths, ready for a build failure message; `z.flattenError(err).fieldErrors` gives per-field arrays; `z.treeifyError` nests by schema shape. Recommend `z.prettifyError` in the validation script and `z.strictObject` so unknown keys fail the build.
- **axe**: `new AxeBuilder({ page }).withTags([...]).analyze()`. In the spike it ran against the exported site with Playwright 1.65.1 and returned `document-title` with impact `serious` (my spike page had no `<title>`), proving the "fail on serious/critical" path. Gotchas: (1) the page must come from `browser.newContext()` (a page from `browser.newPage()` throws "Please use browser.newContext()"); the `@playwright/test` `page` fixture is fine. (2) There is no impact filter option: filter `results.violations` in code for `serious` and `critical`. (3) Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. In axe-core 4.14.1 `wcag22aa` contains only one rule (`target-size`), so a green axe run does not prove WCAG 2.2 AA; keep manual checks (focus visible, keyboard, screen reader, zoom, language of parts) in the spec.

## 4. Options & Technology Comparison Matrix

| Topic / Option | Security (CSP, supply chain) | Maintenance & Licence | Tech Debt & Simplicity | Status |
|---|---|---|---|---|
| Menu (a) popover + tiny enhancer | No inline script, no dependency | Platform API, Baseline newly available | Least code; works without JS; route-change close needs 5-10 lines | Recommended |
| Menu (b) details/summary | Same | Baseline widely available | No Escape, no focus return, SR inconsistency, awkward desktop | Rejected for nav |
| Menu (c) React state | Same | React | Most code and tests; broken before hydration unless designed | Fallback |
| Fonts local woff2 | No build network, bytes pinned in git | OFL, keep OFL.txt | Manual file refresh, a few files | Recommended |
| Fonts `next/font/google` | Build-time fetch from Google; unpinned bytes; offline build fails | OFL | Zero files, easiest | Acceptable alternative |
| Fonts `@fontsource` CSS | npm supply chain | OFL-1.1 | Extra dependency | Not needed |
| 404: root `not-found.tsx` | n/a | Stable | Unstyled shell, no `lang` | Rejected |
| 404: `global-not-found.tsx` | n/a | Experimental flag | Styled, `lang`, small | Recommended (note flag) |

## 5. Security & Risk Analysis

- **CSP**: none of the options need a CSP change. `font-src 'self'` holds for both font routes. Next static export inlines bootstrap scripts, so `script-src 'unsafe-inline'` cannot be removed without a hash/nonce scheme (not in scope; nonces are impossible on static hosting).
- **Supply chain**: zod (MIT) and `@axe-core/playwright` (MPL-2.0, dev only) are the only new packages. Committed fonts avoid a build-time dependency on a third-party host. Run `npm audit` / check advisories when adding them (not done in this spike).
- **Redirect safety**: the `/` to `/en/` rule is an exact, relative destination, so it is not an open redirect. Do not add wildcard redirects (Vercel docs warn about "semantic attacks" with loose patterns).
- **Experimental flag**: `experimental.globalNotFound` can change or be removed in a Next minor; pin Next and cover `out/404.html` with a build test (has `lang`, has stylesheet, contains EN and TH text).

## 6. Could not verify

- Live Vercel behaviour (no deployment): status 404 for `/th/nope/`, 308 on `/` and on `/th/nope` with `trailingSlash: true`, whether the headers rule applies to the 404 response.
- Safari and Firefox behaviour of the popover menu (spike used Chromium only), and real screen readers (VoiceOver, NVDA, TalkBack). Implicit `aria-expanded` is from MDN, not observed.
- Popover staying open after `next/link` navigation, and the desktop `display` override: reasoned from the docs, not tested.
- Hidde de Vries' "On popover accessibility" post was read except its last 9 KB. Roselli's popover-nav rebuild was read through a DEV Community post, not his site.
- `next/root-params` was not exercised. Zod inside `next build` was not exercised.
- Exact "widely available" date for popover is an inference.

## 7. References & Verified URLs

- [1] https://web.dev/blog/popover-baseline - Baseline newly available from 2025-01-27; Safari 18.3 iOS light-dismiss fix.
- [2] https://caniuse.com/mdn-html_global_attributes_popover - first versions Chrome/Edge 114, Firefox 125, Safari/iOS 17.0; usage 93.95%.
- [3] https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using - implicit `aria-expanded`/`aria-details`, Escape, focus return, no-JS declarative popovers.
- [4] https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details - Baseline widely available; no Escape handling; works without JS.
- [5] https://adrianroselli.com/2020/05/disclosure-widgets.html - native details screen reader inconsistencies; ARIA disclosure for nav.
- [6] https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ - APG disclosure navigation (no `menu` role; example not for production).
- [7] https://hidde.blog/popover-semantics/ - popover does not change role; menu is for actions, not link lists (search snippet only).
- [8] https://dev.to/leobaniak/a-primary-nav-flyout-built-on-popover-not-aria-expanded-do4 - popover nav pitfalls (top layer, focus-out, DOM order), July 2026.
- [9] https://vercel.com/docs/routing/custom-404-pages - `404.html` served with 404 (updated 2026-11-17).
- [10] https://vercel.com/docs/project-configuration/vercel-json - `redirects` (`permanent` 308/307), `trailingSlash` semantics, `cleanUrls` (updated 2026-08-14).
- [11] https://vercel.com/docs/redirects - redirect status codes and URL normalization (updated 2026-09-18).
- [12] `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md` and `layout.md` - `global-not-found` (experimental, v15.4.0), root layout under dynamic segment.
- [13] `node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md` - build-time download, self-hosting, Tailwind v4 variable pattern.
- [14] https://fonts.google.com/metadata/fonts (fetched 2026-12-01) - weights/subsets; https://github.com/google/fonts/tree/main/ofl/baijamjuree , `/ibmplexsansthai`, `/ibmplexmono` - METADATA and OFL.txt.
- [15] https://www.npmjs.com/package/@fontsource/bai-jamjuree (and `ibm-plex-sans-thai`, `ibm-plex-mono`) - 5.3.0, OFL-1.1, woff2 per subset/weight.
- [16] https://zod.dev/v4/changelog and https://zod.dev/error-formatting - v4 breaking changes, `prettifyError`/`flattenError`/`treeifyError`.
- [17] npm registry `zod`, `@axe-core/playwright`, `axe-core` (queried 2026-12-01) - versions, licences, peer deps.
- [18] https://playwright.dev/docs/accessibility-testing - AxeBuilder usage with Playwright (search result; tag list checked against installed axe-core 4.14.1 in the spike).
- Spike copy (outside repo, not committed): `C:\Users\SAWETT~1\AppData\Local\Temp\claude\a4825257b1c6edb7\8108ec20-e05f-491b-8fb9-9f5ac88ca06f\scratchpad\research-a\`.
