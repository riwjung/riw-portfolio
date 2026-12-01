import { describe, expect, it } from "vitest";
import { findViolations } from "../scripts/check-public-safe";

describe("findViolations", () => {
  it("flags a raw data file anywhere in the repo", () => {
    expect(findViolations([{ path: "docs/export.csv", text: "" }])).toEqual([
      { path: "docs/export.csv", rule: "raw-data-file", match: "docs/export.csv" },
    ]);
  });

  it("flags an IPv4 address in content", () => {
    const files = [{ path: "content/projects/x.json", text: '{"url":"http://10.1.2.3/app"}' }];
    expect(findViolations(files)).toEqual([
      { path: "content/projects/x.json", rule: "ipv4-address", match: "10.1.2.3" },
    ]);
  });

  it("flags an .aspx link in source code", () => {
    const files = [{ path: "src/app/page.tsx", text: 'href="/legacy/default.aspx"' }];
    expect(findViolations(files)).toEqual([
      { path: "src/app/page.tsx", rule: "aspx-url", match: ".aspx" },
    ]);
  });

  it("ignores text files outside content/, src/ and public/", () => {
    expect(findViolations([{ path: "docs/notes.md", text: "server 10.1.2.3" }])).toEqual([]);
  });

  it("flags an upper-case raw data extension in a nested path", () => {
    expect(findViolations([{ path: "content/data/Export.CSV", text: "" }])).toEqual([
      { path: "content/data/Export.CSV", rule: "raw-data-file", match: "content/data/Export.CSV" },
    ]);
  });

  it("scans any non-binary text file under the scanned folders, such as YAML", () => {
    const files = [{ path: "content/site.yaml", text: "host: 10.1.2.3" }];
    expect(findViolations(files)).toEqual([
      { path: "content/site.yaml", rule: "ipv4-address", match: "10.1.2.3" },
    ]);
  });

  it("skips binary files under the scanned folders", () => {
    expect(findViolations([{ path: "public/images/a.png", text: "10.1.2.3" }])).toEqual([]);
  });

  it("passes clean content", () => {
    expect(findViolations([{ path: "content/profile.json", text: '{"name":"Riw"}' }])).toEqual([]);
  });
});
