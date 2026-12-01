import { spawnSync } from "node:child_process";
import { afterEach, expect, it, vi } from "vitest";
import { absoluteUrl, getSiteUrl, parseSiteUrl } from "../src/lib/site-url";

const origin = "https://riw-portfolio.vercel.app";
afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  undefined,
  "",
  origin.replace("https:", "http:"),
  origin + "/blog",
  origin + "//",
  origin + "/.",
  origin + "/?",
  origin + "/#",
  origin + "?x=1",
  origin + "#x",
  origin.replace("://", "://user@"),
  "https:",
  origin + ":bad",
])("rejects invalid origin %s", (value) => {
  expect(() => parseSiteUrl(value)).toThrow("NEXT_PUBLIC_SITE_URL");
});
it("reads the required environment and joins a path only within this origin", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin + "/");
  expect(getSiteUrl()).toBe(origin);
  expect(absoluteUrl("/th/about/")).toBe(origin + "/th/about/");
  expect(() => absoluteUrl("/".repeat(2) + "elsewhere/")).toThrow("path");
  expect(() => absoluteUrl("about")).toThrow("path");
});
it("rejects a missing origin when loading the actual Next configuration", () => {
  const env = { ...process.env };
  delete env.NEXT_PUBLIC_SITE_URL;
  const child = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", 'await import("./next.config.ts")'],
    { env, encoding: "utf8" },
  );
  expect(child.status).toBe(1);
  expect(child.stderr).toContain("NEXT_PUBLIC_SITE_URL");
});
