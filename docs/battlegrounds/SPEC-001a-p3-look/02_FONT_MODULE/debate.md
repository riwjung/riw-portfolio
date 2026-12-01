# Battleground: how `src/lib/fonts.ts` loads Latin and Thai faces

- **Plan**: SPEC-001a-p3-look, task 02
- **Date**: 2026-12-01
- **Format**: the Planner could not run contender subagents in this session, so it argued each contender itself and checked every claim with a spike (a copy of the repo under the session scratchpad, Next.js 16.4.6, Node 26.14.0, Turbopack build, Chromium through Playwright).
- **Judged by**: Security (#1), Low Technical Debt (#2), Fast Implementation (#3)

## The problem

R21 requires `next/font/local` with Latin and Thai woff2 files. `@fontsource` ships one file per subset and weight, and its own CSS gives each file a `unicode-range`. `next/font/local` has no per-file `unicode-range`: the `declarations` option is copied into every `@font-face` of one call (`next/dist/compiled/@next/font/dist/local/loader.js`). Two files with the same weight and no `unicode-range` in one call would make the browser keep only one of them, and Latin or Thai text would fall back to a system font.

## Contenders

### A. One `next/font/local` call per family and subset, composed in the font stack
Five calls: Bai Jamjuree Latin, Bai Jamjuree Thai, Plex Sans Thai Latin, Plex Sans Thai Thai, Plex Mono Latin. Each call sets its own `variable`. `globals.css` joins the variables: `var(--font-bai-jamjuree), var(--font-bai-jamjuree-th), sans-serif`. The Latin file has no Thai glyphs and the Thai file has no Latin glyphs, so the browser picks the face per glyph.

- Security: no remote request, no new package. Same as the others.
- Technical debt: five similar calls. `next/font` requires literal arguments, so a helper function cannot remove the repetition. A unit test pins the layout, so a wrong path or weight fails `npm test`.
- Speed: spiked end to end in under an hour.
- Spike result: `document.fonts` after loading a page with "Riw Portfolio สวัสดี" in a bold heading and Thai text in a mono label listed `baiJamjureeLatin 700`, `baiJamjureeThai 700`, `plexSansThaiLatin 400`, `plexSansThaiThai 400` and `plexMono 500` as loaded. Thai glyphs in the mono label came from `plexSansThaiThai`.

### B. One call per family, Latin and Thai files in one `src` array
- Security: same.
- Technical debt: low line count, but wrong. The Latin and Thai entries of the same weight produce two `@font-face` rules with identical descriptors. The later rule wins for every character, so one script loses its font. A passing build would hide the fault. Rejected on correctness.

### C. Hand-written `@font-face` rules in `globals.css` with `unicode-range`
- Security: fine, still same-origin.
- Technical debt: avoids five calls but leaves `next/font`, which R21 names. Hashing, fallback metrics (`size-adjust`) and emitted paths become our job. Rejected because it contradicts R21 and D21.

### D. `@fontsource/*` CSS imports
- Security: adds three runtime packages to the supply chain. R21 says the packages are not runtime dependencies.
- Rejected by R21.

### E. `next/font/google`
- Fails the build offline and pins no bytes. Rejected in D21.

## Winner: A

A is the only option that follows R21 and gives correct per-script fonts. Its cost is repeated call blocks, which the test contains.

## Sub-decisions

### Preload
Options: preload everything, preload the Latin calls, preload nothing.
- Next.js preloads per call, not per file. D21 says secondary weights are not preloaded, and that cannot be expressed: a call with three weights preloads all three.
- Preloading the two Latin calls would add 6 preload links (about 80 KB) to every page, including the Thai pages that mostly need the Thai files.
- Choice: `preload: false` on all five calls. `font-display: swap` plus the size-adjusted fallback face keeps the first paint stable, and text stays the largest contentful paint candidate. If the Lighthouse run in plan p5 shows a font-related Performance drop below 90, a follow-up can preload the single face that matters (proto-spec candidate in `00_OVERVIEW.md`).

### Fallback faces
- `fallback: []` on all calls so no system font list sits between the Latin and Thai faces. The generic family (`sans-serif`, `monospace`) is added once, at the end of each token in `globals.css`.
- `adjustFontFallback: false` on the Thai calls. The size-adjusted Arial fallback only helps Latin text.
- The Latin calls keep the generated `<name> Fallback` face (Arial with `size-adjust`), which cuts layout shift. Arial has no Thai glyphs, so Thai characters still fall through to the Thai face. The spike confirmed that.

### Mono stack
`var(--font-plex-mono), var(--font-plex-sans-thai-th), monospace`. Plex Mono has no Thai glyphs, so Thai in a label comes from the Plex Sans Thai Thai file (R21).

### Weights
Taken from the mockup's Google Fonts link: Bai Jamjuree 500, 600, 700; Plex Sans Thai 400, 500, 600; Plex Mono 500. The mockup draws mono text without a weight, which the browser maps to the only mono face it loads (500). The plan copies the same single mono weight.
