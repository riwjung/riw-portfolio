import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type HeaderRule = { source: string; headers: { key: string; value: string }[] };
type VercelConfig = { headers: HeaderRule[] };

function loadConfig(): VercelConfig {
  return JSON.parse(readFileSync("vercel.json", "utf8")) as VercelConfig;
}

function headersForAllPaths(): Map<string, string> {
  const rule = loadConfig().headers.find((entry) => entry.source === "/(.*)");
  if (rule === undefined) {
    throw new Error('vercel.json has no header rule for source "/(.*)"');
  }
  return new Map(rule.headers.map((header) => [header.key.toLowerCase(), header.value]));
}

describe("vercel.json security headers", () => {
  it("sets the baseline headers on every path", () => {
    const headers = headersForAllPaths();
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("permissions-policy")).toBe("camera=(), microphone=(), geolocation=()");
    expect(headers.get("x-frame-options")).toBe("DENY");
  });

  it("sends a CSP that blocks framing, plugins and foreign origins", () => {
    const csp = headersForAllPaths().get("content-security-policy") ?? "";
    for (const directive of [
      "default-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "font-src 'self'",
      "connect-src 'self'",
    ]) {
      expect(csp).toContain(directive);
    }
  });

  it("keeps the exact response CSP on every path", () => {
    const expected = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'none'",
      "object-src 'none'",
    ].join("; ");
    expect(headersForAllPaths().get("content-security-policy")).toBe(expected);
  });
});
