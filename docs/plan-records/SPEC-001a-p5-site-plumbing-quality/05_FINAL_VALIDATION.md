---
model: sonnet
effort: medium
reason: Runs the existing checks and external Lighthouse procedure and records evidence without changing application behavior.
---

# Task 05: Final checks and mobile performance

Read `00_OVERVIEW.md`. Every previous task must be complete. This task adds no source code and therefore has no new red/green implementation. Do not write passing results before running the commands.

## Automated checks

Use Node 26. Local commands read the untracked `.env.local`; retain an existing value. Run in order:

```powershell
npm run check
npm test
npm run build
npm run test:build
npm run e2e:local
npm audit --audit-level=high
git diff --check
```

Every command must exit 0. Record the actual unit, build-test and browser-test counts. A failure goes back to the owning task and is rechecked after correction. Do not continue to a PASS report with an unresolved failure.

## Lighthouse procedure

Lighthouse is a temporary CLI, not a repository dependency. Use installed Chrome or Chromium; do not claim performance results if no compatible browser is available. The two target pages are `/en/` and `/th/projects/maemorkratai-tarot/`. Run with Lighthouse's default mobile emulation and throttling. Headers must match production.

From PowerShell at the repository root, run this complete procedure. It starts only a hidden local static server, writes reports to the operating-system temporary folder, and stops its own process in `finally`.

```powershell
node scripts/write-serve-config.ts
if ($LASTEXITCODE -ne 0) { throw 'Unable to generate local security headers' }
$reportDir = Join-Path ([IO.Path]::GetTempPath()) 'riw-portfolio-SPEC-001a-lighthouse'
New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
$localOrigin = 'http://127.0.0.1:4010'
$nodePath = (Get-Command node -ErrorAction Stop).Source
$serveScript = Join-Path (Get-Location).Path 'node_modules/serve/build/main.js'
$previewProcess = Start-Process -FilePath $nodePath -ArgumentList @("`"$serveScript`"", 'out', '--listen', 'tcp://127.0.0.1:4010', '--no-clipboard') -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -PassThru
try {
  $serverReady = $false
  for ($attempt = 0; $attempt -lt 20; $attempt++) {
    if ($previewProcess.HasExited) { throw 'Static server exited; check for a port conflict' }
    try {
      $response = Invoke-WebRequest -Uri 'http://127.0.0.1:4010/en/' -UseBasicParsing
      if ($response.StatusCode -eq 200) { $serverReady = $true; break }
    } catch { Start-Sleep -Milliseconds 250 }
  }
  if (-not $serverReady) { throw 'Static server did not become ready' }
  foreach ($target in @(@{ Name = 'en-home'; Path = '/en/' }, @{ Name = 'th-project'; Path = '/th/projects/maemorkratai-tarot/' })) {
    $reportBase = Join-Path $reportDir $target.Name
    npx --yes --package=lighthouse lighthouse "$localOrigin$($target.Path)" --chrome-flags='--headless' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html "--output-path=$reportBase"
    if ($LASTEXITCODE -ne 0) { throw "Lighthouse failed for $($target.Name)" }
    $result = Get-Content -LiteralPath "$reportBase.report.json" -Raw | ConvertFrom-Json
    foreach ($category in @('performance', 'accessibility', 'best-practices')) {
      $score = [math]::Round(100 * $result.categories.$category.score)
      Write-Output "$($target.Name) $category $score"
      if ($score -lt 90) { throw "Lighthouse score below 90 for $($target.Name) $category" }
    }
  }
} finally {
  if (-not $previewProcess.HasExited) { Stop-Process -Id $previewProcess.Id }
}
```

Local SEO is recorded for context but does not gate AC25, because canonical URLs point to production. Hosted SEO for these same changed pages must reach 90 after an owner-authorized preview or production deploy. The existing live placeholder is not evidence for the new implementation. If no deployment of the change exists, write that exact pending check into `HANDOFF.md` through the orchestrator.

## Verification evidence

Return actual command outcomes, score table, report paths, any browser-check limits and the acceptance mapping to the Verifier. The Verifier independently performs the prescribed OWASP review and writes its report before archiving plans. GitHub CI is also pending until an authorized PR runs both jobs; local success must not be described as remote CI success. Do not push or deploy to obtain that evidence during this task.
