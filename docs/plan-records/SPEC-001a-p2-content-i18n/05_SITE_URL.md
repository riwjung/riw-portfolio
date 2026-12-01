---
model: sonnet
effort: medium
reason: Origin validation, native Node config loading and build failure coverage.
---

# Require an HTTPS origin for every Next build

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use the installed Node 26 runtime and Vitest. The subprocess imports the real configuration with an isolated environment.

## Tests

### `tests/site-url.test.ts`

```ts
import { spawnSync } from "node:child_process";
import { afterEach, expect, it, vi } from "vitest";
import { absoluteUrl, getSiteUrl, parseSiteUrl } from "../src/lib/site-url";

const origin = "https://riw-portfolio.vercel.app";
afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  undefined,
  "",
  origin.replace("https:", "http:"),
  origin + "/blog",
  origin + "//",
  origin + "/.",
  origin + "/?",
  origin + "/#",
  origin + "?x=1",
  origin + "#x",
  origin.replace("://", "://user@"),
  "https:",
  origin + ":bad",
])("rejects invalid origin %s", (value) => {
  expect(() => parseSiteUrl(value)).toThrow("NEXT_PUBLIC_SITE_URL");
});
it("reads the required environment and joins a path only within this origin", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  expect(getSiteUrl()).toBe(origin);
  expect(absoluteUrl("/th/about/")).toBe(origin + "/th/about/");
  expect(() => absoluteUrl("/".repeat(2) + "elsewhere/")).toThrow("path");
  expect(() => absoluteUrl("about")).toThrow("path");
});
it("rejects a missing origin when loading the actual Next configuration", () => {
  const env = { ...process.env };
  delete env.NEXT_PUBLIC_SITE_URL;
  const child = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", 'await import("./next.config.ts")'],
    { env, encoding: "utf8" },
  );
  expect(child.status).toBe(1);
  expect(child.stderr).toContain("NEXT_PUBLIC_SITE_URL");
});
```


## Red

Run `npm test -- tests/site-url.test.ts`. Expect the missing site-url module to fail collection.

## Implementation

### `src/lib/site-url.ts`

```ts
const envName = "NEXT_PUBLIC_SITE_URL";

export function parseSiteUrl(raw: string | undefined): string {
  if (raw && /^https:\/\/[^/?#\\\s@]+\/?$/i.test(raw) && raw.trim() === raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && url.hostname) return url.origin;
    } catch {
      // Invalid authority, including malformed port numbers.
    }
  }
  throw new Error(`${envName} must be an HTTPS origin`);
}

export function getSiteUrl(): string {
  return parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
}

export function absoluteUrl(path: string): string {
  if (!path.startsWith("/") || /\/\/|\\/.test(path))
    throw new Error("Expected an absolute site path");
  return getSiteUrl() + path;
}
```

Add to `next.config.ts` directly after the NextConfig import, before the existing config object.

```ts
import { getSiteUrl } from "./src/lib/site-url.ts";

getSiteUrl();
```

In `tsconfig.json`, after `"noEmit": true,`, insert the following line. Node 26 native ESM needs the extension for the config import.

```json
    "allowImportingTsExtensions": true,
```

In `README.md` replace the single paragraph `Requires Node.js 26 (`.nvmrc`).` with the text below.

```md
Requires Node.js 26 (`.nvmrc`). Before running `npm run dev`, `npm run check`, `npm run build` or `npm run e2e:local`, copy `.env.example` to `.env.local` in the repository root. Next reads `NEXT_PUBLIC_SITE_URL` from this untracked file. Set it to the HTTPS origin used for canonical links, the sitemap and robots.txt. A single trailing slash is allowed.
```

## Green

First run `git check-ignore .env.local` (prints `.env.local`). In PowerShell, run `if (!(Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }`. Run `npx biome check --write src/lib/site-url.ts tests/site-url.test.ts next.config.ts tsconfig.json` and `npm test -- tests/site-url.test.ts`. Expect all invalid row tests and the subprocess assertion to pass.

For AC18 in the actual build, run the following from PowerShell. The test overrides inherited values only in child processes and keeps existing local files intact. The empty override suppresses the dotenv fallback. The subprocess unit case above exercises complete absence.

```powershell
@'
const { spawnSync } = require("node:child_process");
const site = "https://riw-portfolio.vercel.app";
for (const value of ["", site.replace("https:", "http:"), site + "/blog", site + "/"]) {
  const result = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
    encoding: "utf8", env: { ...process.env, NEXT_PUBLIC_SITE_URL: value },
  });
  if (result.error) throw result.error;
  const valid = value === site + "/";
  if (valid ? result.status !== 0 : result.status === 0 || !(result.stderr + result.stdout).includes("NEXT_PUBLIC_SITE_URL")) {
    throw new Error("Unexpected build result for origin fixture");
  }
}
'@ | node
if ($LASTEXITCODE -ne 0) { throw 'Origin build checks failed' }
```

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
