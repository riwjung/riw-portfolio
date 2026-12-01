# 05 · Content model

Last reviewed: 2026-12-01

All site copy lives in `content/` as JSON and is validated at build time (SPEC-001 implements the schemas). `L` means a bilingual string: `{ "en": "...", "th": "..." }`, both non-empty.

## Entities

```ts
type L = { en: string; th: string };

profile: {
  name: string; nickname: L; role: L; location: L;
  tagline: L; bio: L;
  photo: string; cv: string;                      // paths under public/
  facts: { label: L; value: L }[];
  stats: { value: string; label: L }[];
  contacts: { email: string; linkedin: string; github: string; line: string; phone: string };
}

experience: { id: string; start: string; end: string | null; role: L; org: L; location: L; summary: L }[]
education:  { id: string; start: string; end: string | null; degree: L; school: L; note?: L }[]
skills:     { group: L; items: string[] }[]

project: {
  slug: string;                                   // unique, kebab-case
  title: L;
  kind: "work" | "personal" | "academic";
  category: "web" | "ai" | "iot" | "data" | "network";
  period: string;                                 // "2026-05" or "2026-01/2026-05"
  teams: string[];
  highlight: boolean;                             // exactly 6 are true
  order: number;
  summary: L; problem: L; solution: L;
  features: L[];
  tech: string[];
  impact: { costSavingThbPerYear: number | null; label: L };
  links: { label: L; url: string }[];             // public https URLs only
  sourceItems: number[];                          // contribution CSV "Item" numbers; [] if none
}
```

UI strings live in `content/dictionaries/en.json` and `th.json`, which must have identical keys.

## Projects (16)

The full table, with the CSV item mapping and cost savings, is in section 5.2 of `docs/reference/2026-12-01-portfolio-bootstrap-design.md`. Summary:

- **Work (12):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, xray-centralization-portal, elearning-center, quality-bi-reports, ai-inspection-sheet-update, event-e-coupon, manufacturing-tools-improvements, spare-part-online, pdm-workflow-improvements.
- **Personal (2):** maemorkratai-tarot, ai-video-pipeline (D14).
- **Academic and early career (2):** medication-dispensing-app, network-internship.
- **Home highlights (6):** document-creation, pdm-ai-chatbot, rfid-garment-tracking, change-management-portal, maemorkratai-tarot, ai-video-pipeline.
- **Cost savings:** shown per project and in total (D12). The 12 work projects sum to 6,739,610.44 THB per year, shown as "~6.7M".

## Public-safe rules (D11)

Allowed: the company name (Hana Microelectronics), department abbreviations, sites (LPN1, LPN2), months, technologies, feature descriptions and cost-saving figures.

Never published:
- internal IP addresses, hostnames or URLs;
- internal request or form numbers;
- internal file names;
- employee names;
- screenshots that show real data;
- the raw CSV or Excel export.

`npm run check` runs `scripts/check-public-safe.ts`. It fails when any file in the repo is a CSV, TSV or spreadsheet (`.csv`, `.tsv`, `.xls`, `.xlsx`, `.xlsm`, `.xlsb`, `.ods`), or when a file under `content/`, `src/` or `public/` contains an IPv4 address or an `.aspx` link.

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
