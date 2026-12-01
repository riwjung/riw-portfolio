import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";

export type SourceFile = { path: string; text: string };
export type Violation = { path: string; rule: string; match: string };

const SCANNED_PREFIXES = ["content/", "src/", "public/"];
const BINARY_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".avif",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".pdf",
  ".mp4",
  ".webm",
];
const RAW_DATA_EXTENSIONS = [".csv", ".tsv", ".xls", ".xlsx", ".xlsm", ".xlsb", ".ods"];
const RULES: ReadonlyArray<{ rule: string; pattern: RegExp }> = [
  { rule: "ipv4-address", pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/ },
  { rule: "aspx-url", pattern: /\.aspx\b/i },
];

function hasExtension(filePath: string, extensions: readonly string[]): boolean {
  const lower = filePath.toLowerCase();
  return extensions.some((extension) => lower.endsWith(extension));
}

export function needsTextScan(filePath: string): boolean {
  return (
    SCANNED_PREFIXES.some((prefix) => filePath.startsWith(prefix)) &&
    !hasExtension(filePath, BINARY_EXTENSIONS)
  );
}

export function findViolations(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  for (const file of files) {
    if (hasExtension(file.path, RAW_DATA_EXTENSIONS)) {
      violations.push({ path: file.path, rule: "raw-data-file", match: file.path });
      continue;
    }
    if (!needsTextScan(file.path)) {
      continue;
    }
    for (const { rule, pattern } of RULES) {
      const found = file.text.match(pattern);
      if (found) {
        violations.push({ path: file.path, rule, match: found[0] });
      }
    }
  }
  return violations;
}

function listRepoFiles(): string[] {
  const output = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  return output.split("\0").filter((entry) => entry.length > 0);
}

function readIfScannable(filePath: string): string {
  if (!needsTextScan(filePath) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    return "";
  }
  return readFileSync(filePath, "utf8");
}

function main(): void {
  const files = listRepoFiles().map((filePath) => ({
    path: filePath,
    text: readIfScannable(filePath),
  }));
  const violations = findViolations(files);
  if (violations.length === 0) {
    console.log(`public-safe check: ${files.length} files, no violations`);
    return;
  }
  for (const violation of violations) {
    console.error(`${violation.path}: ${violation.rule} (${violation.match})`);
  }
  process.exitCode = 1;
}

if (import.meta.main) {
  main();
}
