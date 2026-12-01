# Site foundation

SPEC-001a supplies the bilingual application frame. Pages contain skeleton headings; page content and the other projects belong to SPEC-002. CSP hashes belong to SPEC-001b.

## Local commands

Use Node.js 26 and run `npm ci`. Copy `.env.example` to untracked `.env.local` if that file does not exist. Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin, with at most one trailing slash. Missing values, credentials, non-HTTPS schemes, paths, queries and fragments fail configuration validation. There is no code default.

`npm run dev` serves port 3010. `npm run check` runs Biome, route type generation, TypeScript and the public-safe guard. `npm test` runs source tests without requiring an export. `npm run build` writes `out/`, and `npm run test:build` inspects that export. `npm run e2e:local` builds and runs Playwright against port 4010 with the production security headers. `npm audit --audit-level=high` checks the dependency tree.

## Routes and metadata

Only English and Thai routes are exported. Each locale has home, About, Projects and one page per project file. Internal page URLs end with a slash. The language switch preserves the current path, marks its current language and does not link it to itself.

The locale layout owns the document language, font classes, skip link, header, main element and footer. The mobile menu uses native HTML popover behavior even without JavaScript, with enhancement for navigation closure and desktop resizing. Email and telephone links are assembled in the browser from separate values; the build-output suite scans all files for contiguous contact strings. Social links and LINE text remain usable without JavaScript. This is spam reduction; published contact details are intentionally available to visitors.

Vercel permanently redirects `/` to `/en/` and normalizes trailing slashes. A separate root route group provides an English meta-refresh fallback and visible link when served locally. It is noindex and absent from the sitemap. The global 404 is a complete styled document with English and Thai blocks and both home links. It has no canonical because one file represents arbitrary unmatched URLs.

Every real page uses `buildPageMetadata` for title, description, canonical and `en`, `th`, `x-default` alternates. The default alternate is the English version of that same path. Static sitemap and robots files use the required production origin.

## Content

Zod 4 strict schemas validate `content/profile.json`, `content/projects/*.json` and both dictionaries. Errors name the source file and field. The profile contains layout fields only. Localized strings need nonempty English and Thai values. The dictionaries have exactly the same 23 keys. A missing CV file fails validation.

Project slugs match file names and are unique. Projects sort by `order`, then slug. Period is optional. A supplied period is one month, an ordered month range or a start month followed by `present`. Links require HTTPS. The initial project is the public MaeMorKratai site; its private repository is not linked and its period is omitted. Owner copy review remains part of SPEC-002.

## Theme and font files

The single static Tailwind theme block resets the default palette and defines Theme B colours and display, body and mono font stacks. Components use those token utilities. Colour literals in `src/` are restricted to the theme stylesheet and site icon.

Root `fonts/` contains only the thirteen pinned woff2 files, their three unedited `OFL.txt` licences and three `SOURCE.md` provenance files. Families are Bai Jamjuree, IBM Plex Sans Thai and IBM Plex Mono, copied from Fontsource 5.3.0 packages outside the repository dependency tree. Latin and Thai faces use separate `next/font/local` calls. Mono labels use Plex Sans Thai for Thai glyphs. No secondary weights are preloaded. Keep licence bytes and hashes intact when refreshing files.

The icon is an orange dot on an indigo square in `src/app/icon.svg`. The scaffold favicon is removed.

## Public repository checks

The allowlist permits the approved social and project hosts, the owner's public email address and the W3C XML namespace host in namespace context. The guard scans content, source, public assets, documentation except reference material and root Markdown according to D23. It rejects prohibited schemes and internal hosts, unapproved public-content destinations and disallowed PDF, PNG and JPEG metadata. Reports contain only path, line and rule. Negative fixtures construct prohibited examples in memory. Do not bypass a rule with a source-file exemption.

The committed web CV comes only from the explicitly approved web-CV source. Metadata is removed with qpdf before it enters public assets. Other personal documents and company exports stay outside the repository. Biome rejects `dangerouslySetInnerHTML`.

## Acceptance and deployment evidence

Build tests inspect routes, language and metadata, private contact sequences, asset origins, sitemap, robots, 404, colours, fonts and icon. Playwright checks interactions and runs axe on all five page types in both locales, failing on serious or critical findings. Local mobile Lighthouse targets `/en/` and `/th/projects/maemorkratai-tarot/` and requires at least 90 in Performance, Accessibility and Best Practices. The full command and temporary report procedure are in p5 task 05.

Hosted SEO for the changed pages must reach 90 after deployment. Verify live HTTP 308 responses for `/` and `/en` and the existing five headers. Remote `check-and-test` and `e2e` must pass on the PR; both inherit the workflow's production origin. Owner phone and Safari review follows `docs/deployment.md`. Record actual scores and outcomes in the verification report and keep unperformed hosted checks pending in `HANDOFF.md`. No deployment or CI result is implied by this document.
