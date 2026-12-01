---
model: haiku
effort: low
reason: Two anchored documentation edits.
---

# Document validated content and the runtime dependency

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

No harness changes.

## Tests

Documentation has no executable behavior. Match the old lines in the two diffs first.

## Red

Before applying the diffs, `rg -n 'Zod 4 strict schemas' docs/architectures/tech-stack.md` should have no match.

## Implementation

Edit only the specified lines. The hunks use anchors above the public-safe rules so they apply after p1 rewords its guard examples. p3 owns a separate fonts row in the stack table.

### `docs/context/05-content-model.md`

```diff
-All site copy lives in `content/` as JSON and is validated at build time (SPEC-001 implements the schemas). `L` means a bilingual string: `{ "en": "...", "th": "..." }`, both non-empty.
+Site copy lives in `content/` as JSON. SPEC-001a validates the layout profile, projects and UI dictionaries at build time with strict Zod 4 objects in `src/lib/schema.ts`. An unknown key or an invalid value stops the export with the file and field path. `L` means an object with non-empty English and Thai strings.
@@
-  name: string; nickname: L; role: L; location: L;
-  tagline: L; bio: L;
-  photo: string; cv: string;                      // paths under public/
-  facts: { label: L; value: L }[];
-  stats: { value: string; label: L }[];
+  name: string; nickname: string;
+  cv: string;                                     // URL path to an existing file under public/
@@
-experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
+// SPEC-002 adds the page profile fields and the following collections.
+experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
@@
-  period: string;                                 // "2026-05" or "2026-01/2026-05"
+  period?: string;                                // YYYY-MM, YYYY-MM/YYYY-MM or YYYY-MM/present
@@
-  highlight: boolean;                             // exactly 6 are true
+  highlight: boolean;                             // SPEC-002 adds the collection-wide count
@@
-UI strings live in `content/dictionaries/en.json` and `th.json`, which must have identical keys.
+Place each project in `content/projects/{slug}.json`. Both versions of each bilingual field must have text. Dates use months 01 through 12, and a closed range ends on or after its start. Omit `period` when the project has no published date (D27). Project URLs use HTTPS. The loader sorts projects by ascending `order` and breaks ties by slug.
+
+The two files in `content/dictionaries/` contain exactly the 23 flat keys in SPEC-001a Appendix A. Use `getDictionary(lang)` in server code. Call `loadProfile()` or `loadProjects()` in server code to validate and read the corresponding files. `loadProject(slug)` returns `undefined` when the slug is absent. The export validates the CV path and both dictionaries even if a page only consumes a subset of fields.
+
+SPEC-001a ships `maemorkratai-tarot` with no development dates. SPEC-002 adds the remaining projects, the portrait, the role, location, tagline, biography, facts and stats, and the aggregate rules. The full planned inventory follows.
```

### `docs/architectures/tech-stack.md`

Insert the validation row directly below the data row.

```diff
 | Data | JSON files in `content/`, validated at build time; no database | D01, D16 |
+| Content validation | Zod 4 strict schemas for profile, projects and EN/TH dictionaries | SPEC-001a R23 to R29, D25 to D27 |
```

The p5 documentation executor incorporates the schema, loader and metadata APIs from this plan into `docs/knowledges/features/site-foundation.md`. Section 3.2 of the shared contract assigns the feature document to p5.

## Green

Run `rg -n 'Zod 4 strict schemas|exactly the 23 flat keys|YYYY-MM/present' docs/architectures/tech-stack.md docs/context/05-content-model.md`. Expect the validation row, dictionary paragraph and optional period comment. Run `npm test`; expect all unit tests to pass.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
