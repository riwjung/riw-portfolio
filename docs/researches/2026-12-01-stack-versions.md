# Stack versions and static-export limits

- **Date**: 2026-12-01
- **Researcher**: Claude Code (bootstrap)
- **Question**: Which versions does the scaffold use, and what does a static export not support?

## 1. Versions (npm registry, 2026-12-01)

| Package | Version |
|---|---|
| next, create-next-app | 16.4.6 |
| react | 19.3.1 |
| @biomejs/biome | 2.6.9 |
| vitest | 5.1.2 |
| @vitejs/plugin-react | 6.3.0 |
| jsdom | 31.0.1 |
| @testing-library/react | 16.3.3 |
| @testing-library/dom | 10.4.2 |
| @testing-library/jest-dom | 8.0.0 |
| @playwright/test | 1.65.1 |
| serve | 14.2.8 |
| @types/node | 26.6.11 |

## 2. Node.js

Node.js release index (https://nodejs.org/dist/index.json, 2026-12-01): v26.14.0 is LTS "Lithium", v24.23.0 is LTS "Krypton", v22.23.5 is LTS "Jod" (maintenance until April 2027).

Vercel: Node.js 26 LTS is generally available and is the default for new projects; 24.x and 22.x are also offered. Sources: https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel, https://vercel.com/docs/functions/runtimes/node-js/node-js-versions

## 3. create-next-app 16.4.6 flags used

`--ts --tailwind --biome --app --src-dir --import-alias "@/*" --use-npm --disable-git --agents-md --no-agent-feedback --yes`. Tailwind and `AGENTS.md` are on by default. `--biome` replaces ESLint.

## 4. Static export limits

- [Dynamic Routes](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes) with `dynamicParams: true`
- [Dynamic Routes](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes) without `generateStaticParams()`
- [Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route) that rely on Request
- [Cookies](https://nextjs.org/docs/app/api-reference/functions/cookies)
- [Rewrites](https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites)
- [Redirects](https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects)
- [Headers](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers)
- [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [Incremental Static Regeneration](https://nextjs.org/docs/app/guides/incremental-static-regeneration)
- [Image Optimization](https://nextjs.org/docs/app/api-reference/components/image) with the default `loader`
- [Draft Mode](https://nextjs.org/docs/app/guides/draft-mode)
- [Server Actions](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Intercepting Routes](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes)

Source: `node_modules/next/dist/docs/01-app/02-guides/static-exports.md` (App Router "Unsupported Features" list).

## 5. GitHub Actions

`actions/checkout` latest release v7.0.1, `actions/setup-node` latest release v7.1.0 (GitHub API, 2026-12-01). The workflow uses `@v7`.

## 6. What create-next-app 16.4.6 generated (2026-12-01)

- No `postcss.config.mjs`. Tailwind v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts` (`tailwindcss` and `@tailwindcss/turbopack` 4.3.3).
- `next.config.ts` had `cacheComponents: true` and `partialPrefetching: true`. We removed both: the site is a full static export and uses neither.
- Pinned by the scaffold: `react` and `react-dom` 19.3.0, `@biomejs/biome` 2.4.2, `typescript` ^5, `@types/node` ^20 (raised to 26 in Task 3.5). These pins are kept; upgrades go through a later spec.
