import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toServeConfig } from "../scripts/write-serve-config";

describe("toServeConfig", () => {
  it("maps the all-paths rule to a serve glob and keeps every header", () => {
    const config = toServeConfig({
      headers: [{ source: "/(.*)", headers: [{ key: "X-Frame-Options", value: "DENY" }] }],
    });
    expect(config).toEqual({
      headers: [{ source: "**", headers: [{ key: "X-Frame-Options", value: "DENY" }] }],
    });
  });

  it("rejects a source it cannot translate", () => {
    expect(() => toServeConfig({ headers: [{ source: "/en/(.*)", headers: [] }] })).toThrow(
      "Unsupported vercel.json header source",
    );
  });

  it("carries the real vercel.json CSP into the local server config", () => {
    const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
    const keys = toServeConfig(vercel).headers[0]?.headers.map((header) => header.key) ?? [];
    expect(keys).toContain("Content-Security-Policy");
  });
});
