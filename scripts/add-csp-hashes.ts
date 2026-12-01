import { isUtf8 } from "node:buffer";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type DefaultTreeAdapterTypes, defaultTreeAdapter, html, parse } from "parse5";
import { publishDottedSegmentFiles } from "./next-export-segments.ts";

const { isElementNode, isTextNode } = defaultTreeAdapter;
type ChildNode = DefaultTreeAdapterTypes.ChildNode;
type Element = DefaultTreeAdapterTypes.Element;

function* elements(children: ChildNode[]): Generator<Element> {
  for (const child of children) {
    if (!isElementNode(child)) continue;
    yield child;
    // The default adapter stores template contents separately from childNodes.
    yield* elements(child.childNodes);
  }
}

function scriptText(children: ChildNode[]): string {
  let text = "";
  for (const child of children) {
    if (isTextNode(child)) text += child.value;
    if (isElementNode(child)) text += scriptText(child.childNodes);
  }
  return text;
}

function insertPolicy(source: string, path: string): string {
  const bomLength = source.startsWith("\uFEFF") ? 1 : 0;
  const document = parse(source.slice(bomLength), {
    scriptingEnabled: true,
    sourceCodeLocationInfo: true,
  });
  const hashes = new Set<string>();
  let headEnd: number | undefined;

  for (const { tagName, namespaceURI, attrs, childNodes, sourceCodeLocation } of elements(
    document.childNodes,
  )) {
    if (namespaceURI === html.NS.HTML) {
      if (tagName === "head") headEnd = sourceCodeLocation?.startTag?.endOffset;
      if (
        tagName === "meta" &&
        attrs.some(
          ({ name, value }) =>
            name === "http-equiv" && value.trim().toLowerCase() === "content-security-policy",
        )
      ) {
        throw new Error(`${path}: Existing meta CSP`);
      }
    }
    if (tagName !== "script" || (namespaceURI !== html.NS.HTML && namespaceURI !== html.NS.SVG)) {
      continue;
    }
    const external = attrs.some(({ name, namespace }) =>
      namespaceURI === html.NS.HTML
        ? name === "src"
        : name === "href" && (namespace === undefined || namespace === html.NS.XLINK),
    );
    if (external) continue;
    const unexpected = attrs.find(({ name, namespace }) => name !== "id" || namespace);
    if (unexpected) {
      throw new Error(`${path}: Unexpected inline script attribute: ${unexpected.name}`);
    }
    const hash = createHash("sha256").update(scriptText(childNodes), "utf8").digest("base64");
    hashes.add(`'sha256-${hash}'`);
  }

  if (headEnd === undefined) throw new Error(`${path}: Missing explicit head opening tag`);
  const offset = headEnd + bomLength;
  const policy = ["script-src 'self'", ...hashes].join(" ");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  return `${source.slice(0, offset)}${meta}${source.slice(offset)}`;
}

export function addCspHashes(outDir: string): number {
  const paths = readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.html$/i.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  if (paths.length === 0) throw new Error(`${outDir}: No exported HTML files`);

  const pages = paths.map((path) => {
    const bytes = readFileSync(path);
    if (!isUtf8(bytes)) throw new Error(`${path}: Exported HTML is not UTF-8`);
    return { path, source: insertPolicy(bytes.toString("utf8"), path) };
  });
  for (const { path, source } of pages) writeFileSync(path, source);
  return pages.length;
}

if (import.meta.main) {
  const segmentCount = publishDottedSegmentFiles("out", ".next");
  const pageCount = addCspHashes("out");
  console.log(`Added script CSP to ${pageCount} exported HTML files`);
  if (segmentCount > 0) console.log(`Copied ${segmentCount} dotted Next.js segment files`);
}
