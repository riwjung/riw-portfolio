# Battleground: shape of the `@theme` block in `src/app/globals.css`

- **Plan**: SPEC-001a-p3-look, task 03
- **Date**: 2026-12-01
- **Format**: argued by the Planner (no contender subagents in this session) and checked with builds and Biome in a scratch copy of the repo.
- **Judged by**: Security (#1), Low Technical Debt (#2), Fast Implementation (#3)

## The problem

The Shared Contract asks for one `@theme` block that first resets `--color-*: initial` and then defines the 12 colour tokens and the three font tokens. AC29 later needs "the built CSS contains every value of Appendix C". Tailwind v4 writes a theme variable into the built CSS only when a utility uses it, unless the block is `static`. Font tokens refer to `next/font` variables that are set on `<html>`.

## Contenders

### A. `@theme static { ... }`
- All 12 colour values are in the built CSS on every build, used or not, so AC29 does not depend on which utilities a page happens to use.
- The font tokens are written as `var(--font-bai-jamjuree), ...` on `:root`. `<html>` carries the `next/font` variable classes and is also `:root`, so the references resolve on the same element. The spike's `getComputedStyle` showed the right family list.
- Biome 2.4.2 parses `@theme static {` (with `css.parser.tailwindDirectives` on) and `npm run check` passes.
- Security: build-time CSS only. No difference.
- Debt: one block, no hidden behaviour.

### B. Plain `@theme { ... }`
- Smallest code. The built CSS drops tokens that no utility uses yet (`panel`, `band`, `indigo` are unused until SPEC-002), so AC29 would fail or depend on page content. Rejected.

### C. `@theme static inline { ... }` (or `inline static`)
- Would be ideal in Tailwind. Biome 2.4.2 fails to parse two options ("expected `{` but instead found `inline`"), and `npm run check` fails. Rejected, and the plan does not edit `biome.json` for it.

### D. `@theme inline { ... }` for fonts and a second `@theme static { ... }` for colours
- Two blocks break the contract ("one `@theme` block") and the test that counts them. Rejected.

## Winner: A

## Other choices

- **Base layer**: a `@layer base { body { background-color: var(--color-bg); color: var(--color-text); } }` rule is added. Tailwind's preflight already sets the body font from `--font-sans` (spike: `--default-font-family: var(--font-sans)`), but nothing sets the page colours. With the rule, p4's layout and p5's `global-not-found` do not need to remember colour classes on `<body>`. It uses `var()` so no extra literal is introduced.
- **Hex case**: Biome's CSS formatter lowercases hex values, so the stylesheet has `#f5f6fb`, not Appendix C's `#F5F6FB`. Tests compare case-insensitively. Tailwind's minifier also shortens `#ffffff` to `#fff` in the build output, so p5's AC29 check must accept both spellings (recorded in `00_OVERVIEW.md`).
- **Default palette**: `--color-*: initial` removes Tailwind's palette. The spike showed that `bg-blue-500` and `text-white` then generate nothing, while `bg-transparent` and `text-current` still work because they are keywords, not palette entries. Task 03 tests both.
- **How the test reads Tailwind output**: the test calls `compile()` from the `tailwindcss` package (already a dev dependency) with a small stylesheet loader. No new dependency, no build step.
