# Public-safe guard

The `check` npm script runs Biome, Next type generation, TypeScript and `scripts/check-public-safe.ts` in sequence. Biome enforces `security/noDangerouslySetInnerHtml` at error level. The Node guard reads paths from Git, applies text rules to scoped files and checks PDF, PNG and JPEG metadata across the repository. It processes one file at a time and sends only file, line and rule to stderr.

The guard uses Node's URL parser and zlib. The committed allowlist lives in `scripts/public-safe-allowlist.json`. qpdf prepares the CV locally. The site has no runtime dependency on the guard or qpdf.

[Usage and diagnostics](../knowledges/features/public-safe-guard.md)
