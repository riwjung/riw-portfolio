import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("static site plumbing config", () => {
  it("redirects root permanently and normalizes trailing slashes", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8"));
    expect(config.trailingSlash).toBe(true);
    expect(config.redirects).toEqual([{ source: "/", destination: "/en/", permanent: true }]);
    expect(config.headers).toHaveLength(1);
    expect(config.headers[0].source).toBe("/(.*)");
    expect(config.headers[0].headers).toHaveLength(5);
  });

  it("gives both CI jobs the canonical origin and checks exports after building", () => {
    const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
    expect(workflow).toMatch(
      /^env:\r?\n {2}NEXT_PUBLIC_SITE_URL: https:\/\/riw-portfolio\.vercel\.app\r?\n/m,
    );
    expect(workflow).toContain("  check-and-test:");
    expect(workflow).toContain("  e2e:");
    const checkJob = workflow.split("  check-and-test:")[1]?.split("  e2e:")[0] ?? "";
    expect(checkJob).toMatch(/- run: npm run build\r?\n {6}- run: npm run test:build/);
    expect(workflow).toContain("permissions:\n  contents: read");
    expect(workflow).toContain("persist-credentials: false");
  });
});
