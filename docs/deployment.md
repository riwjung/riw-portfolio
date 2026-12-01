# Deployment

Last reviewed: 2026-12-01

Production is a Vercel project that builds from `main`. Every pull request gets a preview deployment. There is no database and there are no secrets (D01, D16).

## Owner steps (once)

1. Create a **public** GitHub repository named `riw-portfolio` (D03), add it as `origin`, and push `main`. Ask the agent for the exact commands when ready.
   - Before the first push, run `git log --format='%ae %ce' | sort -u` and confirm it lists only `sawettachatsuthum@gmail.com`. The repo sets `user.email` locally (`git config user.email`); a clone on another machine needs the same setting before its first commit.
2. In GitHub → Settings → Rules → Rulesets, add an **Active** ruleset `main-protection` that targets the default branch, with an empty bypass list:
   - Restrict deletions
   - Block force pushes
   - Require a pull request before merging, with 0 required approvals (the owner cannot approve their own pull request)
   - Require status checks to pass: `check-and-test` and `e2e` (source: GitHub Actions). The checks appear in the picker only after CI has run once on GitHub.

   From then on, `main` changes only through pull requests: push a branch, let CI and the Vercel preview run, then merge.
3. In Vercel → Add New → Project, import the repository:
   - Framework preset: Next.js
   - Root Directory: `./`
   - Build command, output directory and install command: leave the defaults (Vercel runs the `build` script and detects the static export)
   - Node.js version: 26.x (also read from `engines.node`)
   - Environment variable: `NEXT_PUBLIC_SITE_URL=https://<project>.vercel.app` for **Production and Preview** (previews point their canonical URLs at production), not marked sensitive (the value is public). `.env.example` assumes `riw-portfolio.vercel.app`; if Vercel assigns another subdomain, use it here and in `.env.example`.
   - Vercel Toolbar: turn it off for the project in the Vercel project settings, or expect CSP console errors on preview deployments. The toolbar loads scripts from `vercel.live`, which the CSP blocks. Production is not affected.
4. After the first deploy, check the headers:
   ```sh
   curl -I https://<project>.vercel.app/
   ```
   The response must include `content-security-policy`, `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy` and `x-frame-options: DENY`.
5. Open the site on a phone and in Safari. Record the results, with dates, in `HANDOFF.md`.

## Day to day

Open a pull request, check the Vercel preview link on the pull request, merge into `main` to deploy production.
