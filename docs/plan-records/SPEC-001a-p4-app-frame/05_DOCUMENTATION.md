---
model: haiku
effort: low
reason: Apply the two owned documentation edits with exact text and verify their anchors.
---

# Document the locale frame

Read `00_OVERVIEW.md` first.

## Harness and tests

This task changes Markdown. Check the two sections against the contracts exported by tasks 01 to 04. Keep p1's safety notes and the p5 sections separate.

## Red

Before editing, `rg -F "The locale layout owns the document" docs/context/03-architecture.md` returns exit 1.

## Implementation

In `docs/context/03-architecture.md`, replace exactly the status paragraph beginning `Status: **target, a proposal**` with the following paragraph.

```markdown
The locale routes and shared frame are implemented in SPEC-001a. The page bodies remain skeletons until SPEC-002.
```

Replace only the heading `## Routes (target)` with `## Routes`. Replace the Projects table row's description `All projects with filter tabs` with `Projects heading`, and the case-study table row's description `Project case study` with `Localized project title`. Append the following complete section at EOF.

```markdown
## Locale layout

The locale layout owns the document at each English and Thai page. Its static parameters come from `LOCALES`. The project route enumerates the slugs from `loadProjects()`. Both segments disable dynamic parameters. Page metadata comes from `buildPageMetadata` with a locale-less path.

The first focusable link targets `main#main`. The header renders the current language as text and links the other language to the matching page. Below 768 px a button opens the native popover. Escape returns focus to the button. Following a link or crossing into the desktop layout closes the open panel. The native menu control works before hydration.

The footer reads the validated profile at build time. Only split contact values and translated labels cross into ContactLinks. It assembles the email and phone links after hydration. A browser with scripting disabled sees a note at each contact and can still use the public profile links.
```

In `docs/knowledges/code-standards.md`, directly after the `## 2. Test Harness` heading, insert this single bullet.

```markdown
- Build-output tests live in `tests/build/*.test.ts`. Run `npm run build` and then `npm run test:build`. The shared readers in `tests/helpers/build-output.ts` accept paths relative to `out/` and list names with POSIX separators.
```

Append this line to section 4, after its existing bullets.

```markdown
- 2026-12-01 SPEC-001a p4: Keep checks that require a static export out of the ordinary unit suite. The two Vitest configurations enforce separate test discovery, and `vitest.config.mts` sets `test.env.__NEXT_TRAILING_SLASH` to `"true"` so `next/link` matches `next.config.ts`.
```

The estimate assigns the consolidated feature document and the next stack-table edit to p5. The p4 architecture and test instructions above are its inputs.

## Green

Run `rg -F "The locale layout owns the document" docs/context/03-architecture.md` and `rg -F "tests/helpers/build-output.ts" docs/knowledges/code-standards.md`. Both print their new lines. Run `npm run check` and `git diff --check`. Expect exit 0 for both.
