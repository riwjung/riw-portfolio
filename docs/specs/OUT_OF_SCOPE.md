# Out of Scope Register

This document captures items, secondary features, and unaddressed edge cases deferred during specification discussions with **Spectre** to avoid context bloat, scope creep, and token degradation.

It serves as seed context for future Spectre spec sessions or for graduating into candidate Proto-Specs in `TODO.md`.

---

## Deferred Items Register

| Item | Spec session | Reason | Revisit when |
|---|---|---|---|
| A UI component library (Ant Design was proposed for the mobile menu) | SPEC-001 (2026-12-01) | Two styling systems, more JavaScript, menu dead before hydration; the HTML popover does the job (D22) | A future spec needs complex widgets (date pickers, data tables) |
| Separate English and Thai 404 pages | SPEC-001 (2026-12-01) | A static host serves one not-found file; per-language routing needs legacy Vercel config or client JavaScript (D18) | Vercel offers per-prefix not-found files for static output |
| A Thai spelling of the owner's name | SPEC-001 (2026-12-01) | Not provided; the English name is used in both languages (D25) | The owner provides it |
| Removing `'unsafe-inline'` from the CSP header itself | SPEC-001 (2026-12-01) | Needs per-page response headers, which static `vercel.json` cannot generate; meta hashes enforce the strict policy instead (D24) | Hosting with per-page headers |
