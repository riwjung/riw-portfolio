import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import allowlist from "./public-safe-allowlist.json" with { type: "json" };

export type SourceFile = { path: string; text: string };
export type Violation = { path: string; line: number; rule: string };

const rawData = /\.(?:csv|tsv|xlsx?|xlsm|xlsb|ods)$/i;
const binary = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf|mp4|webm)$/i;
const source = /^(?:content|src|public)\//;
const docs = /^(?:docs\/(?!reference\/)|[^/]+\.md$)/i;
const urls = /(?<![\w/:\\])(?:[a-z][a-z\d+.-]*:)?\/\/(?=[\w%[])[^\s"'\x60<>{}\\()*]+/gi;
const emails = /[\w.%+-]+@(?:[\w-]+\.)*[\w-]+/g;
const ipv4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

export function needsTextScan(path: string): boolean {
  return (source.test(path) || docs.test(path)) && !binary.test(path) && !rawData.test(path);
}

function docHost(host: string): boolean {
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)$/.test(host)
  );
}

function internal(host: string): boolean {
  return !host.includes(".") || /\.(?:local|lan|corp|internal|intranet|home)$/i.test(host);
}

function urlRule(token: string, document: boolean): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(token.replace(/[.,;:!?]+$/, ""), "https:" + "/".repeat(2) + "example.org");
  } catch {
    return "invalid-url";
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (document && docHost(host)) return;
  const namespace =
    allowlist.xmlNamespaceHosts.includes(host) &&
    [
      "/2000/svg",
      "/1999/xlink",
      "/1999/xhtml",
      "/2001/XMLSchema",
      "/2001/XMLSchema-instance",
      "/XML/1998/namespace",
    ].includes(parsed.pathname) &&
    !parsed.username &&
    !parsed.password &&
    !parsed.port &&
    !parsed.search &&
    !parsed.hash;
  if (namespace) return;
  if (parsed.protocol === "http:") return "insecure-url";
  if (internal(host)) return "internal-host";
  if (!document && !allowlist.hosts.includes(host)) return "host-not-allowed";
}

function lineRules(text: string, document: boolean): Set<string> {
  const rules = new Set<string>();
  if (/[.]aspx\b/i.test(text)) rules.add("aspx-url");
  for (const [value] of text.matchAll(ipv4)) {
    if (!document || !docHost(value)) rules.add("ipv4-address");
  }
  for (const [value] of text.matchAll(urls)) {
    const rule = urlRule(value, document);
    if (rule) rules.add(rule);
  }
  for (const [value] of text.matchAll(emails)) {
    const host = value.slice(value.lastIndexOf("@") + 1).toLowerCase();
    if (document && docHost(host)) continue;
    if (internal(host)) rules.add("internal-host");
    else if (!document && !allowlist.emails.includes(value)) rules.add("email-not-allowed");
  }
  return rules;
}

export function findViolations(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  for (const { path, text } of files) {
    if (rawData.test(path)) {
      violations.push({ path, line: 1, rule: "raw-data-file" });
    } else if (needsTextScan(path)) {
      for (const [index, line] of text.split(/\r\n?|\n/).entries()) {
        for (const rule of lineRules(line, docs.test(path))) {
          violations.push({ path, line: index + 1, rule });
        }
      }
    }
  }
  return violations;
}

export type BinaryFile = { path: string; bytes: Uint8Array };

const cannotInspect = "uninspectable-binary";
const metadataFile = /\.(?:pdf|png|jpe?g)$/i;
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function pdfNames(text: string): string {
  return text.replace(/#([0-9a-f]{2})/gi, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  );
}

function pdfMetadata(text: string): boolean {
  const decoded = pdfNames(text);
  return (
    /\/(?:Info|Author|Creator|Producer|Subject|Keywords|CreationDate|ModDate|Metadata)\b|<(?:[\w.-]+:)?xmpmeta\b|<\?xpacket\b/i.test(
      decoded,
    ) ||
    /\/Title(?=[\s%(<])(?:\s|%[^\r\n]*[\r\n])*(?:\(|<(?!<)|[+-]?\d)/i.test(
      decoded.replaceAll("\0", " "),
    )
  );
}

function pdfRule(bytes: Buffer): string | undefined {
  const text = bytes.toString("latin1");
  if (!text.startsWith("%PDF-") || !/%%EOF\s*$/.test(text)) return cannotInspect;
  if (/\/Encrypt\b/.test(pdfNames(text))) return cannotInspect;
  if (pdfMetadata(text)) return "pdf-metadata";
  const openings = /\bstream(?:\r\n|\n|\r)/g;
  let start = openings.exec(text);
  let previousEnd = 0;
  let remaining = 128 * 1024 * 1024;
  while (start) {
    const from = openings.lastIndex;
    const prefix = text.slice(previousEnd, start.index);
    const object = Array.from(prefix.matchAll(/\b\d+\s+\d+\s+obj\b/g)).at(-1);
    if (!object || object.index === undefined) return cannotInspect;
    const dict = pdfNames(prefix.slice(object.index + object[0].length));
    const length = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(dict);
    const marker = text.indexOf("endstream", from);
    if (marker < 0) return cannotInspect;
    const end = length ? from + Number(length[1]) : marker;
    if (
      end > bytes.length ||
      (length && !/^(?:\r\n?|\n)?endstream\b/.test(text.slice(end, end + 16)))
    ) {
      return cannotInspect;
    }
    const filter = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(dict)?.[1];
    if (filter && /\/(?:FlateDecode|Fl)\b/.test(filter)) {
      if (!/^(?:\/(?:FlateDecode|Fl)|\[\s*\/(?:FlateDecode|Fl)\s*\])$/.test(filter))
        return cannotInspect;
      if (remaining <= 0) return cannotInspect;
      try {
        const data = inflateSync(bytes.subarray(from, end), {
          maxOutputLength: Math.min(remaining, 32 * 1024 * 1024),
        });
        remaining -= data.length;
        if (pdfMetadata(data.toString("latin1"))) return "pdf-metadata";
      } catch {
        return cannotInspect;
      }
    } else if (filter && !/\/Subtype\s*\/Image\b/.test(dict)) {
      return cannotInspect;
    }
    previousEnd = text.indexOf("endstream", end) + "endstream".length;
    openings.lastIndex = previousEnd;
    start = openings.exec(text);
  }
}

function pngRule(bytes: Buffer): string | undefined {
  if (!bytes.subarray(0, 8).equals(pngSignature)) return cannotInspect;
  for (let i = 8; i + 12 <= bytes.length; ) {
    const end = i + 12 + bytes.readUInt32BE(i);
    if (end > bytes.length) return cannotInspect;
    const name = bytes.toString("latin1", i + 4, i + 8);
    if (["tEXt", "zTXt", "iTXt", "eXIf", "tIME"].includes(name)) return "png-metadata";
    if (name === "IEND") return end === bytes.length ? undefined : cannotInspect;
    i = end;
  }
  return cannotInspect;
}

function jpegRule(bytes: Buffer): string | undefined {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return cannotInspect;
  let i = 2;
  let inScan = false;
  while (i < bytes.length) {
    if (inScan) {
      i = bytes.indexOf(0xff, i);
      if (i < 0) return cannotInspect;
    }
    if (bytes[i++] !== 0xff) return cannotInspect;
    while (bytes[i] === 0xff) i++;
    const tag = bytes[i++];
    if (inScan && (tag === 0 || (tag >= 0xd0 && tag <= 0xd7))) continue;
    if (tag === 0xd9) return i === bytes.length ? undefined : cannotInspect;
    if (tag === 0xe1 || tag === 0xed || tag === 0xfe) return "jpeg-metadata";
    if (tag === 1) continue;
    if (i + 2 > bytes.length) return cannotInspect;
    const length = bytes.readUInt16BE(i);
    if (length < 2 || i + length > bytes.length) return cannotInspect;
    i += length;
    inScan = tag === 0xda;
  }
  return cannotInspect;
}

export function findMetadataViolations(files: readonly BinaryFile[]): Violation[] {
  const hits: Violation[] = [];
  for (const { path, bytes } of files) {
    if (!metadataFile.test(path)) continue;
    const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let rule: string | undefined;
    if (/\.pdf$/i.test(path)) rule = pdfRule(data);
    else if (/\.png$/i.test(path)) rule = pngRule(data);
    else rule = jpegRule(data);
    if (rule) hits.push({ path, line: 1, rule });
  }
  return hits;
}

function report({ path, line, rule }: Violation): void {
  const safePath = path.replace(/[\p{Cc}\p{Cf}]/gu, (char) => encodeURIComponent(char));
  console.error(safePath + ":" + line + ": " + rule);
  process.exitCode = 1;
}

function main(): void {
  const output = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  for (const path of new Set(output.split("\0").filter(Boolean))) {
    try {
      const stat = lstatSync(path, { throwIfNoEntry: false });
      if (!stat) continue;
      if (stat.isSymbolicLink()) {
        report({ path, line: 1, rule: "uninspected-link" });
        continue;
      }
      if (!stat.isFile()) continue;
      if (metadataFile.test(path)) {
        const bytes = readFileSync(path);
        for (const hit of findMetadataViolations([{ path, bytes }])) report(hit);
        continue;
      }
      const text = needsTextScan(path) ? readFileSync(path, "utf8") : "";
      for (const hit of findViolations([{ path, text }])) report(hit);
    } catch {
      report({ path, line: 1, rule: "unreadable-file" });
    }
  }
  if (!process.exitCode) console.log("public-safe check: no violations");
}

if (import.meta.main) {
  try {
    main();
  } catch {
    report({ path: ".", line: 1, rule: "file-list-error" });
  }
}
