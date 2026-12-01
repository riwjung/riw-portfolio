---
model: haiku
effort: low
reason: Mechanical copy of pinned files with a hash check, plus pasting complete test and SOURCE.md text. No decisions left.
---

# Task 01: Commit the font files

Read `00_OVERVIEW.md` first.

## Goal

Create `fonts/` at the repository root with the Latin and Thai woff2 files of the weights the mockup uses, each family's unedited `OFL.txt`, and a `SOURCE.md` that records the package, the version and a SHA-256 per file (R21, AC30, D28). Add the test that checks all of it.

## Files

| Action | Path |
| :--- | :--- |
| Create | `tests/fonts-files.test.ts` |
| Create | `fonts/bai-jamjuree/` (6 woff2, `OFL.txt`, `SOURCE.md`) |
| Create | `fonts/ibm-plex-sans-thai/` (6 woff2, `OFL.txt`, `SOURCE.md`) |
| Create | `fonts/ibm-plex-mono/` (1 woff2, `OFL.txt`, `SOURCE.md`) |

Pinned versions: `@fontsource/bai-jamjuree@5.3.0`, `@fontsource/ibm-plex-sans-thai@5.3.0`, `@fontsource/ibm-plex-mono@5.3.0`. Weights: Bai Jamjuree 500, 600, 700; IBM Plex Sans Thai 400, 500, 600; IBM Plex Mono 500 (Latin only, the family has no Thai glyphs). These are the weights in the Google Fonts link of `docs/reference/mockups/home-theme-mockup.html`.

Do not add the packages to `package.json`. Do not edit, rename or re-compress any file, and do not edit `OFL.txt`.

## Setup

Use Git Bash, Node 26 (`node -v` prints `v26.x`; on this machine run `export PATH="/c/nvm4w/nodejs:$PATH"` first), working directory at the repository root.

## Harness

None. The test below uses only `node:fs`, `node:crypto` and Vitest.

## Tests

Create `tests/fonts-files.test.ts` with exactly this content.

```ts
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Family = {
  dir: string;
  packageName: string;
  licenceHeader: string;
  files: readonly string[];
};

const FONT_ROOT = "fonts";
const PACKAGE_VERSION = "5.3.0";
const OFL_HEADER = "SIL OPEN FONT LICENSE Version 1.1";
const MAX_TOTAL_BYTES = 200_000;

const FAMILIES: readonly Family[] = [
  {
    dir: "bai-jamjuree",
    packageName: "@fontsource/bai-jamjuree",
    licenceHeader: "Bai Jamjuree",
    files: [
      "bai-jamjuree-latin-500-normal.woff2",
      "bai-jamjuree-latin-600-normal.woff2",
      "bai-jamjuree-latin-700-normal.woff2",
      "bai-jamjuree-thai-500-normal.woff2",
      "bai-jamjuree-thai-600-normal.woff2",
      "bai-jamjuree-thai-700-normal.woff2",
    ],
  },
  {
    dir: "ibm-plex-sans-thai",
    packageName: "@fontsource/ibm-plex-sans-thai",
    licenceHeader: "IBM Corp.",
    files: [
      "ibm-plex-sans-thai-latin-400-normal.woff2",
      "ibm-plex-sans-thai-latin-500-normal.woff2",
      "ibm-plex-sans-thai-latin-600-normal.woff2",
      "ibm-plex-sans-thai-thai-400-normal.woff2",
      "ibm-plex-sans-thai-thai-500-normal.woff2",
      "ibm-plex-sans-thai-thai-600-normal.woff2",
    ],
  },
  {
    dir: "ibm-plex-mono",
    packageName: "@fontsource/ibm-plex-mono",
    licenceHeader: "IBM Corp.",
    files: ["ibm-plex-mono-latin-500-normal.woff2"],
  },
];

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function sourceRows(sourceMd: string): Map<string, string> {
  const rows = new Map<string, string>();
  for (const match of sourceMd.matchAll(/^\| `([^`]+)` \| `([0-9a-f]{64})` \|$/gm)) {
    const [, name, hash] = match;
    if (name !== undefined && hash !== undefined) {
      rows.set(name, hash);
    }
  }
  return rows;
}

describe.each(FAMILIES)("fonts/$dir", (family) => {
  const folder = join(FONT_ROOT, family.dir);

  it("holds exactly the expected files", () => {
    expect(existsSync(folder)).toBe(true);
    const actual = readdirSync(folder).sort();
    const expected = [...family.files, "OFL.txt", "SOURCE.md"].sort();
    expect(actual).toEqual(expected);
  });

  it("ships only Latin and Thai woff2 files (Thai only where the family has Thai glyphs)", () => {
    for (const name of family.files) {
      expect(name).toMatch(/-(latin|thai)-\d{3}-normal\.woff2$/);
      if (family.dir === "ibm-plex-mono") {
        expect(name).not.toContain("-thai-");
      }
    }
  });

  it("stores real woff2 data", () => {
    for (const name of family.files) {
      const bytes = readFileSync(join(folder, name));
      expect(bytes.subarray(0, 4).toString("latin1")).toBe("wOF2");
      expect(bytes.length).toBeGreaterThan(5_000);
    }
  });

  it("keeps the licence text next to the files", () => {
    const text = readFileSync(join(folder, "OFL.txt"), "utf8");
    expect(text).toContain(OFL_HEADER);
    expect(text).toContain(family.licenceHeader);
  });

  it("records the package, the version and a SHA-256 per file in SOURCE.md", () => {
    const sourceMd = readFileSync(join(folder, "SOURCE.md"), "utf8");
    expect(sourceMd).toContain(`\`${family.packageName}\``);
    expect(sourceMd).toContain(`\`${PACKAGE_VERSION}\``);
    const rows = sourceRows(sourceMd);
    expect([...rows.keys()].sort()).toEqual([...family.files, "OFL.txt"].sort());
    for (const [name, hash] of rows) {
      expect(sha256(join(folder, name)), name).toBe(hash);
    }
  });
});

describe("font payload", () => {
  it("stays under the size budget", () => {
    let total = 0;
    for (const family of FAMILIES) {
      for (const name of family.files) {
        total += statSync(join(FONT_ROOT, family.dir, name)).size;
      }
    }
    expect(total).toBeLessThan(MAX_TOTAL_BYTES);
  });

  it("has no other folder or loose file under fonts/", () => {
    expect(readdirSync(FONT_ROOT).sort()).toEqual(FAMILIES.map((family) => family.dir).sort());
  });
});
```

## Red

```bash
npx vitest run tests/fonts-files.test.ts
```

Expected: the run fails because `fonts/` does not exist. Last lines: `Test Files  1 failed (1)` and `Tests  14 failed | 3 passed (17)`. Failure messages include `expected false to be true` (folder missing) and `ENOENT: no such file or directory, open '...\fonts\bai-jamjuree\...'`. If every test passes, stop and report: the test cannot fail.

## Implementation

### Step 1: copy and verify the files

Save the script outside the repository, then run it from the repository root. It installs the three pinned packages in a throwaway folder, copies only the files listed above, copies each package's `LICENSE` as `OFL.txt` without changing it, and checks every file against a SHA-256 list. It stops on the first mismatch.

```bash
SCRIPT_FILE="$(mktemp)"
cat > "$SCRIPT_FILE" <<'SCRIPT'
set -euo pipefail

# Run from the repository root (the folder that holds package.json) in Git Bash, with Node 26 on PATH.
test -f package.json
test ! -e fonts

FONT_SCRATCH_ROOT="$(realpath "${TMPDIR:-/tmp}")"
SCRATCH="$(mktemp -d "$FONT_SCRATCH_ROOT/riw-portfolio-fonts.XXXXXXXX")"
FONT_SCRATCH_RESOLVED="$(realpath "$SCRATCH")"
case "$FONT_SCRATCH_RESOLVED" in
  "$FONT_SCRATCH_ROOT"/riw-portfolio-fonts.*) ;;
  *) echo "Unexpected font scratch directory" >&2; exit 1 ;;
esac
trap 'rm -rf -- "$FONT_SCRATCH_RESOLVED"' EXIT

(
  cd "$SCRATCH"
  npm init -y > /dev/null
  npm install --save-exact --ignore-scripts --no-audit --no-fund \
    @fontsource/bai-jamjuree@5.3.0 \
    @fontsource/ibm-plex-sans-thai@5.3.0 \
    @fontsource/ibm-plex-mono@5.3.0
)

PKG="$SCRATCH/node_modules/@fontsource"

mkdir -p fonts/bai-jamjuree fonts/ibm-plex-sans-thai fonts/ibm-plex-mono

for weight in 500 600 700; do
  for subset in latin thai; do
    cp "$PKG/bai-jamjuree/files/bai-jamjuree-$subset-$weight-normal.woff2" fonts/bai-jamjuree/
  done
done

for weight in 400 500 600; do
  for subset in latin thai; do
    cp "$PKG/ibm-plex-sans-thai/files/ibm-plex-sans-thai-$subset-$weight-normal.woff2" fonts/ibm-plex-sans-thai/
  done
done

cp "$PKG/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2" fonts/ibm-plex-mono/

cp "$PKG/bai-jamjuree/LICENSE" fonts/bai-jamjuree/OFL.txt
cp "$PKG/ibm-plex-sans-thai/LICENSE" fonts/ibm-plex-sans-thai/OFL.txt
cp "$PKG/ibm-plex-mono/LICENSE" fonts/ibm-plex-mono/OFL.txt

(
  cd fonts
  sha256sum -c - <<'HASHES'
28e190032b678cbd8a376278e80603f11db95a156475fa00e7bcf9401b2abbb1  bai-jamjuree/bai-jamjuree-latin-500-normal.woff2
5ae338ac0db4222226ad96bf1b4b460030c3af1affabb475c67bf218b2eaa83f  bai-jamjuree/bai-jamjuree-latin-600-normal.woff2
01f179f3f3b1ae29e89409cfdc4665af5c775995dfb2c13f6c8f5d1907028119  bai-jamjuree/bai-jamjuree-latin-700-normal.woff2
b57547aa660596a2fecf04aa05bad428b73b2474eecd9abb96135cc833295cf1  bai-jamjuree/bai-jamjuree-thai-500-normal.woff2
547483c6fbedcc13f4c04489c4ec3f6be4c69877ae7cd4cfbf4a0d289889ba32  bai-jamjuree/bai-jamjuree-thai-600-normal.woff2
697c31a8fdd0232b2e88c6adfa9475af2522e1f2a5fdc391d8c314fb9f75ba75  bai-jamjuree/bai-jamjuree-thai-700-normal.woff2
74b7deafa632a5ed301dc322fcc2867ac200402e06b6d0b0b01faf09b8514e3e  bai-jamjuree/OFL.txt
82ddd36544e4776857cce6ab26d0e509d10c1eeddf872c1b16f421489b0096a7  ibm-plex-sans-thai/ibm-plex-sans-thai-latin-400-normal.woff2
50cf74f017a2d3a07154e829a48d259c52cb4c068e80bed3b75a3dbe024d7168  ibm-plex-sans-thai/ibm-plex-sans-thai-latin-500-normal.woff2
2a1bc932c82cf188c06d8f29797dd31bc0604229571e08f340d816aa9e4014b4  ibm-plex-sans-thai/ibm-plex-sans-thai-latin-600-normal.woff2
2d66381c26d32bf2a95bfe559d1a5ed5475fcdac3fa128e45a33301010d42056  ibm-plex-sans-thai/ibm-plex-sans-thai-thai-400-normal.woff2
7e01c133031aba4ca902d81930096f0224d83f808014c1232016b49e0a7ecff6  ibm-plex-sans-thai/ibm-plex-sans-thai-thai-500-normal.woff2
ea935955dc3bccb684f8fb772dbd429250dd0d3dfee9483995a3ee3456471df8  ibm-plex-sans-thai/ibm-plex-sans-thai-thai-600-normal.woff2
0eda9417087c7f8fd73ef70d2598e66bbf2e5fabc121fe796fa2e36b9eb16789  ibm-plex-sans-thai/OFL.txt
01d285447409c8a588692162439a038b8cbd7871309ee20267b0d2d91c6e8e22  ibm-plex-mono/ibm-plex-mono-latin-500-normal.woff2
23b0a9d0c6d3f140a0b77e483c5cfa6bba574325ef5cb189ed9f2fec4884533f  ibm-plex-mono/OFL.txt
HASHES
)

echo "fonts copied and verified"
SCRIPT
bash "$SCRIPT_FILE"
rm -f "$SCRIPT_FILE"
```

Expected: 16 lines ending in `: OK`, then `fonts copied and verified`. If any line says `FAILED`, or `test ! -e fonts` stops the script, or `npm install` cannot reach the registry, stop and report. Do not substitute other files, and do not repair a hash mismatch by editing the list.

### Step 2: write the three SOURCE.md files

Create each file with exactly this content (LF line endings, one trailing newline).

`fonts/bai-jamjuree/SOURCE.md`

```markdown
# Bai Jamjuree font files

Source: npm package `@fontsource/bai-jamjuree`, version `5.3.0`, licence OFL-1.1.

The files come from the package `files/` folder: subsets `latin` and `thai`, weights 500, 600 and 700, normal style, woff2 only. They are not renamed or modified. `OFL.txt` is the package `LICENSE` file, unedited.

The package is not a dependency of this repository. To refresh the files, install the package in a folder outside the repository, copy the files again, and update the version and hashes below.

| File | SHA-256 |
| :--- | :--- |
| `bai-jamjuree-latin-500-normal.woff2` | `28e190032b678cbd8a376278e80603f11db95a156475fa00e7bcf9401b2abbb1` |
| `bai-jamjuree-latin-600-normal.woff2` | `5ae338ac0db4222226ad96bf1b4b460030c3af1affabb475c67bf218b2eaa83f` |
| `bai-jamjuree-latin-700-normal.woff2` | `01f179f3f3b1ae29e89409cfdc4665af5c775995dfb2c13f6c8f5d1907028119` |
| `bai-jamjuree-thai-500-normal.woff2` | `b57547aa660596a2fecf04aa05bad428b73b2474eecd9abb96135cc833295cf1` |
| `bai-jamjuree-thai-600-normal.woff2` | `547483c6fbedcc13f4c04489c4ec3f6be4c69877ae7cd4cfbf4a0d289889ba32` |
| `bai-jamjuree-thai-700-normal.woff2` | `697c31a8fdd0232b2e88c6adfa9475af2522e1f2a5fdc391d8c314fb9f75ba75` |
| `OFL.txt` | `74b7deafa632a5ed301dc322fcc2867ac200402e06b6d0b0b01faf09b8514e3e` |
```

`fonts/ibm-plex-sans-thai/SOURCE.md`

```markdown
# IBM Plex Sans Thai font files

Source: npm package `@fontsource/ibm-plex-sans-thai`, version `5.3.0`, licence OFL-1.1.

The files come from the package `files/` folder: subsets `latin` and `thai`, weights 400, 500 and 600, normal style, woff2 only. They are not renamed or modified. `OFL.txt` is the package `LICENSE` file, unedited.

The package is not a dependency of this repository. To refresh the files, install the package in a folder outside the repository, copy the files again, and update the version and hashes below.

| File | SHA-256 |
| :--- | :--- |
| `ibm-plex-sans-thai-latin-400-normal.woff2` | `82ddd36544e4776857cce6ab26d0e509d10c1eeddf872c1b16f421489b0096a7` |
| `ibm-plex-sans-thai-latin-500-normal.woff2` | `50cf74f017a2d3a07154e829a48d259c52cb4c068e80bed3b75a3dbe024d7168` |
| `ibm-plex-sans-thai-latin-600-normal.woff2` | `2a1bc932c82cf188c06d8f29797dd31bc0604229571e08f340d816aa9e4014b4` |
| `ibm-plex-sans-thai-thai-400-normal.woff2` | `2d66381c26d32bf2a95bfe559d1a5ed5475fcdac3fa128e45a33301010d42056` |
| `ibm-plex-sans-thai-thai-500-normal.woff2` | `7e01c133031aba4ca902d81930096f0224d83f808014c1232016b49e0a7ecff6` |
| `ibm-plex-sans-thai-thai-600-normal.woff2` | `ea935955dc3bccb684f8fb772dbd429250dd0d3dfee9483995a3ee3456471df8` |
| `OFL.txt` | `0eda9417087c7f8fd73ef70d2598e66bbf2e5fabc121fe796fa2e36b9eb16789` |
```

`fonts/ibm-plex-mono/SOURCE.md`

```markdown
# IBM Plex Mono font files

Source: npm package `@fontsource/ibm-plex-mono`, version `5.3.0`, licence OFL-1.1.

The files come from the package `files/` folder: subset `latin` only (the family has no Thai glyphs), weight 500, normal style, woff2 only. They are not renamed or modified. `OFL.txt` is the package `LICENSE` file, unedited.

The package is not a dependency of this repository. To refresh the files, install the package in a folder outside the repository, copy the files again, and update the version and hashes below.

| File | SHA-256 |
| :--- | :--- |
| `ibm-plex-mono-latin-500-normal.woff2` | `01d285447409c8a588692162439a038b8cbd7871309ee20267b0d2d91c6e8e22` |
| `OFL.txt` | `23b0a9d0c6d3f140a0b77e483c5cfa6bba574325ef5cb189ed9f2fec4884533f` |
```

## Green

```bash
npx vitest run tests/fonts-files.test.ts
```

Expected: `Test Files  1 passed (1)` and `Tests  17 passed (17)`.

## Check

```bash
npm run check
npm test
```

Expected: both exit 0. `npm run check` ends with `public-safe check: <n> files, no violations` (the guard does not scan `fonts/`). `npm test` shows all test files passing.

## Done when

- `fonts/` holds exactly 13 woff2 files, 3 `OFL.txt` and 3 `SOURCE.md`, and nothing else.
- Compare status against the task-start baseline. This task adds only `fonts/` and `tests/fonts-files.test.ts`; preserve pre-existing changes from other plans. This task does not edit `package.json` or `package-lock.json`.
- Report the 16 `OK` lines count and the test totals. Do not commit.
