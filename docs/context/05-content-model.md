# 05 · Content model

Last reviewed: 2026-12-01

Site copy lives in `content/` as JSON. SPEC-001a validates the layout profile, projects and UI dictionaries at build time with strict Zod 4 objects in `src/lib/schema.ts`. An unknown key or an invalid value stops the export with the file and field path. `L` means an object with non-empty English and Thai strings.

## Entities

```ts
type L = { en: string; th: string };

profile: {
  name: string; nickname: string;
  cv: string;                                     // URL path to an existing file under public/
  contacts: { email: string; linkedin: string; github: string; line: string; phone: string };
}

// SPEC-002 adds the page profile fields and the following collections.
experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
education:  { id: string; start: string; end: string | null; degree: L; school: L; note?: L }[]
skills:     { group: L; items: string[] }[]

project: {
  slug: string;                                   // unique, kebab-case
  title: L;
  kind: "work" | "personal" | "academic";
  category: "web" | "ai" | "iot" | "data" | "network";
  period?: string;                                // YYYY-MM, YYYY-MM/YYYY-MM or YYYY-MM/present
  teams: string[];
  highlight: boolean;                             // SPEC-002 adds the collection-wide count
  order: number;
  summary: L; problem: L; solution: L;
  features: L[];
  tech: string[];
  impact: { costSavingThbPerYear: number | null; label: L };
  links: { label: L; url: string }[];             // public https URLs only
  sourceItems: number[];                          // contribution CSV "Item" numbers; [] if none
}
```

Place each project in `content/projects/{slug}.json`. Both versions of each bilingual field must have text. Dates use months 01 through 12, and a closed range ends on or after its start. Omit `period` when the project has no published date (D27). Project URLs use HTTPS. The loader sorts projects by ascending `order` and breaks ties by slug.

The two files in `content/dictionaries/` contain exactly the 23 flat keys in SPEC-001a Appendix A. Use `getDictionary(lang)` in server code. Call `loadProfile()` or `loadProjects()` in server code to validate and read the corresponding files. `loadProject(slug)` returns `undefined` when the slug is absent. The export validates the CV path and both dictionaries even if a page only consumes a subset of fields.

SPEC-001a ships `maemorkratai-tarot` with no development dates. SPEC-002 adds the remaining projects, the portrait, the role, location, tagline, biography, facts and stats, and the aggregate rules. The full planned inventory follows.

## Projects (13)

The full table, with the CSV item mapping and cost savings, is in section 5.2 of `docs/reference/2026-12-01-portfolio-bootstrap-design.md`. The owner removed `quality-bi-reports`, `ai-inspection-sheet-update` and `pdm-workflow-improvements` from the site (D30). Summary:

- **Work (9):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, xray-centralization-portal, elearning-center, event-e-coupon, manufacturing-tools-improvements, spare-part-online.
- **Personal (2):** maemorkratai-tarot, ai-video-pipeline (D14).
- **Academic and early career (2):** medication-dispensing-app, network-internship.
- **Case-study details:** locked (D31; first locked on 2026-12-08, briefly published in full on 2026-12-09, then locked again). Pages show the title, summary and impact, plus blurred previews and a contact prompt; setting `CASE_STUDIES_LOCKED` in `src/lib/case-studies.ts` to `false` publishes the full pages.
- **Home highlights (6):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, maemorkratai-tarot, ai-video-pipeline.
- **Cost savings:** shown per project and in total (D12). All 12 delivered work projects sum to 6,739,610.44 THB per year, shown as "~6.7M". The stats strip keeps that total and the 21 delivered items, including the three projects the site no longer lists (D30); the 9 listed work projects sum to 6,541,788 THB.

## Public-safe rules (D11)

Allowed: the company name (Hana Microelectronics), department abbreviations, sites (LPN1, LPN2), months, technologies, feature descriptions and cost-saving figures.

Never published:
- internal IP addresses, hostnames or URLs;
- internal request or form numbers;
- internal file names;
- employee names;
- screenshots that show real data;
- the raw CSV or Excel export.

`npm run check` runs `scripts/check-public-safe.ts`. It fails when any file in the repo is a CSV, TSV or spreadsheet (`.csv`, `.tsv`, `.xls`, `.xlsx`, `.xlsm`, `.xlsb`, `.ods`), or when a file under `content/`, `src/` or `public/` contains an IPv4 address or a legacy ASP.NET Web Forms link.

## Personal data

Published by the owner's choice (D13): name, portrait, email, phone, LinkedIn, GitHub and LINE ID. Nothing else personal (birth date, address, family) goes on the site.

| Item | Value |
|---|---|
| Email | `sawettachatsuthum@gmail.com` |
| Phone | `088-267-6788` |
| LinkedIn | https://www.linkedin.com/in/sawettachat-suthum-0685a8453/ |
| GitHub | https://github.com/riwjung |
| LINE ID | `ddriwdd` |
| Portrait source | `..\Resume\RiwPic.png` (365×487 px), copied to `public/images/` in SPEC-002 |
