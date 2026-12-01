import { deflateSync } from "node:zlib";
import { expect, it } from "vitest";
import { findMetadataViolations } from "../scripts/check-public-safe";

const inspect = (path: string, bytes: Buffer) => findMetadataViolations([{ path, bytes }]);
function pdf(body: string, compressed: boolean): Buffer {
  const stream = compressed ? deflateSync(Buffer.from(body)) : Buffer.from(body);
  const dict = compressed ? "/Type /ObjStm /N 1 /First 4 /Filter /FlateDecode " : "";
  return Buffer.concat([
    Buffer.from("%PDF-1.7\n1 0 obj\n<< " + dict + "/Length " + stream.length + " >>\nstream\n"),
    stream,
    Buffer.from("\nendstream\nendobj\n%%EOF"),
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

it.each([
  "(sample)",
  "<73616d706c65>",
  "6 0 R",
])("detects a title value in an unreferenced compressed dictionary (%s)", (value) => {
  expect(inspect("orphan.pdf", pdf(`5 0 << /T#69tle% comment\n${value} >>`, true))).toEqual([
    { path: "orphan.pdf", line: 1, rule: "pdf-metadata" },
  ]);
});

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
