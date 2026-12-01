---
model: sonnet
effort: medium
reason: Apply and verify the complete failure-handling paths.
---

# Binary metadata

## Harness

Use Buffer and zlib from Node. Construct synthetic compressed object bodies, PNG chunks and JPEG markers in memory. The scan checks metadata structures. qpdf validates the actual CV in task 05. The tagged PDF fixture includes a role-map key and a structure-element name. The Info variant adds a title in object 7 and points to it from the trailer dictionary in the xref stream. The compressed variant moves objects 4 through 7 into an object stream.

For the task 05 deviation retry, task 02 already has its original metadata harness. Insert the new block from `function taggedPdf` through the Flate failure test immediately before `const signature` in the existing test file. Replace only `pdfMetadata` in the existing guard during Implementation. The [deviation record](../../battlegrounds/SPEC-001a-p1-public-safe-guard/05_WEB_CV/deviation.md) records the reproduced failure.

## Tests

On a fresh implementation, create `tests/public-safe-metadata.test.ts` with the full body below. On the retry, copy the block starting at `function taggedPdf` and ending at the closing `});` of the Flate failure test. Insert it once immediately before `const signature` in the existing file.

```ts
import { deflateSync } from "node:zlib";
import { expect, it } from "vitest";
import { findMetadataViolations } from "../scripts/check-public-safe";

const inspect = (path: string, bytes: Buffer) => findMetadataViolations([{ path, bytes }]);
function pdf(body: string, compressed: boolean): Buffer {
  const stream = compressed ? deflateSync(Buffer.from(body)) : Buffer.from(body);
  const dict = compressed ? "/Type /ObjStm /N 1 /First 4 /Filter /FlateDecode " : "";
  return Buffer.concat([
    Buffer.from("%PDF-1.7\n1 0 obj\n<< " + dict + "/Length " + stream.length + " >>\nstream\n"),
    stream, Buffer.from("\nendstream\nendobj\n%%EOF"),
  ]);
}
it.each([true, false])("detects Info fields and XMP (compressed=%s)", (compressed) => {
  for (const body of ["5 0 << /Author (sample) >>", "<x:xmpmeta/>"]) {
    expect(inspect("assets/a.pdf", pdf(body, compressed))).toEqual([
      { path: "assets/a.pdf", line: 1, rule: "pdf-metadata" },
    ]);
  }
  expect(inspect("assets/a.pdf", pdf("5 0 << /Count 0 >>", compressed))).toEqual([]);
});

function taggedPdf(compressed: boolean, withInfo: boolean): Buffer {
  const chunks = [Buffer.from("%PDF-1.7\n")];
  let offset = chunks[0].length;
  const xrefId = compressed ? 9 : 8;
  const xref = Buffer.alloc((xrefId + 1) * 7);
  function entry(id: number, type: number, position: number, index: number) {
    xref.writeUInt8(type, id * 7);
    xref.writeUInt32BE(position, id * 7 + 1);
    xref.writeUInt16BE(index, id * 7 + 5);
  }
  function object(id: number, value: string | Buffer) {
    entry(id, 1, offset, 0);
    const chunk = Buffer.concat([
      Buffer.from(`${id} 0 obj\n`),
      Buffer.from(value),
      Buffer.from("\nendobj\n"),
    ]);
    chunks.push(chunk);
    offset += chunk.length;
  }
  function streamObject(id: number, dict: string, data: Buffer) {
    object(
      id,
      Buffer.concat([
        Buffer.from(`<< ${dict} /Length ${data.length} >>\nstream\n`),
        data,
        Buffer.from("\nendstream"),
      ]),
    );
  }
  entry(0, 0, 0, 65535);
  object(1, "<< /Type /Catalog /Pages 2 0 R /StructTreeRoot 5 0 R /MarkInfo << /Marked true >> >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 72 72] /Resources << >> >>");
  const values = [
    "<< /Title /P >>",
    "<< /Type /StructTreeRoot /K [6 0 R] /RoleMap 4 0 R >>",
    "<< /Type /StructElem /S /Title /P 5 0 R >>",
    withInfo ? "<< /T#69tle (sample) >>" : "null",
  ];
  if (compressed) {
    let header = "";
    let body = "";
    for (const [index, value] of values.entries()) {
      entry(4 + index, 2, 8, index);
      header += `${4 + index} ${body.length} `;
      body += `${value}\n`;
    }
    const dict = `/Type /ObjStm /N ${values.length} /First ${header.length} /Filter /FlateDecode`;
    streamObject(8, dict, deflateSync(Buffer.from(header + body)));
  } else {
    for (const [index, value] of values.entries()) object(4 + index, value);
  }
  const startXref = offset;
  entry(xrefId, 1, startXref, 0);
  const info = withInfo ? " /In#66o 7 0 R" : "";
  streamObject(xrefId, `/Type /XRef /W [1 4 2] /Size ${xrefId + 1} /Root 1 0 R${info}`, xref);
  chunks.push(Buffer.from(`startxref\n${startXref}\n%%EOF\n`));
  return Buffer.concat(chunks);
}

it.each([true, false])("distinguishes tagged structure and Info (compressed=%s)", (compressed) => {
  expect(inspect("tagged.pdf", taggedPdf(compressed, false))).toEqual([]);
  expect(inspect("tagged.pdf", taggedPdf(compressed, true))).toEqual([
    { path: "tagged.pdf", line: 1, rule: "pdf-metadata" },
  ]);
});

it.each(["(sample)", "<73616d706c65>", "6 0 R"])(
  "detects a title value in an unreferenced compressed dictionary (%s)",
  (value) => {
    expect(inspect("orphan.pdf", pdf(`5 0 << /T#69tle% comment\n${value} >>`, true))).toEqual([
      { path: "orphan.pdf", line: 1, rule: "pdf-metadata" },
    ]);
  },
);

it("fails closed when a declared Flate stream cannot be decoded", () => {
  const bytes = Buffer.from(
    "%PDF-1.7\n1 0 obj\n<< /Filter /FlateDecode /Length 3 >>\nstream\nbad\nendstream\nendobj\n%%EOF",
  );
  expect(inspect("broken.pdf", bytes)).toEqual([
    { path: "broken.pdf", line: 1, rule: "uninspectable-binary" },
  ]);
});

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
function chunk(name: string): Buffer {
  return Buffer.concat([Buffer.alloc(4), Buffer.from(name), Buffer.alloc(4)]);
}
it.each(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"])("recognizes PNG %s", (tag) => {
  const clean = Buffer.concat([signature, chunk("IEND")]);
  expect(inspect("logo.PNG", clean)).toEqual([]);
  expect(inspect("logo.PNG", Buffer.concat([signature, chunk(tag), chunk("IEND")]))).toEqual([
    { path: "logo.PNG", line: 1, rule: "png-metadata" },
  ]);
});

it.each([0xe1, 0xed, 0xfe])("recognizes JPEG marker %i, including after a scan", (tag) => {
  const scan = [0xff, 0xd8, 0xff, 0xda, 0, 2, 0x41, 0xff, 0, 0x42];
  expect(inspect("photo.jpeg", Buffer.from([...scan, 0xff, 0xd9]))).toEqual([]);
  expect(inspect("photo.jpeg", Buffer.from([...scan, 0xff, tag, 0, 2, 0xff, 0xd9]))).toEqual([
    { path: "photo.jpeg", line: 1, rule: "jpeg-metadata" },
  ]);
});

it.each(["pdf", "png", "jpg"])("fails closed on truncated %s", (ext) => {
  expect(inspect("x." + ext, Buffer.alloc(0))[0]?.rule).toBe("uninspectable-binary");
});
```

## Red

`npm test -- tests/public-safe-metadata.test.ts` fails because the metadata function is missing on a fresh implementation. On a deviation retry, both clean tagged-PDF controls fail with `pdf-metadata`.

## Implementation

On a fresh implementation, add `import { inflateSync } from "node:zlib";` to `scripts/check-public-safe.ts`, insert the block below before `function report(` and apply the `main` insertion that follows it.

On the retry, replace the existing `function pdfMetadata(text: string): boolean` definition with only the matching function from the block below. Keep the existing imports, types, other detector functions and CLI integration.

```ts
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
    if (end > bytes.length || (length && !/^(?:\r\n?|\n)?endstream\b/.test(text.slice(end, end + 16)))) {
      return cannotInspect;
    }
    const filter = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(dict)?.[1];
    if (filter && /\/(?:FlateDecode|Fl)\b/.test(filter)) {
      if (!/^(?:\/(?:FlateDecode|Fl)|\[\s*\/(?:FlateDecode|Fl)\s*\])$/.test(filter)) return cannotInspect;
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
  for (let i = 8; i + 12 <= bytes.length;) {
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
```

On a fresh implementation, insert the following in `main` immediately before `const text = needsTextScan(path)`. This applies to tracked and nonignored untracked binaries in every folder. On a retry, keep the existing block in place.

```ts
      if (metadataFile.test(path)) {
        const bytes = readFileSync(path);
        for (const hit of findMetadataViolations([{ path, bytes }])) report(hit);
        continue;
      }
```

## Green

Run `npx --no-install biome check --write scripts/check-public-safe.ts tests/public-safe-metadata.test.ts`, `npm test -- tests/public-safe-metadata.test.ts tests/public-safe.test.ts`, `npm run lint` and `npm run typecheck`. Expect all commands to exit zero.
