// @vitest-environment jsdom
import { webcrypto } from "node:crypto";
import { expect, it } from "vitest";
import { listOutFiles, readOutText } from "../helpers/build-output";

async function scriptHash(script: Element): Promise<string> {
  const text = Buffer.from(script.textContent ?? "", "utf8");
  const digest = await webcrypto.subtle.digest("SHA-256", text);
  return `'sha256-${Buffer.from(digest).toString("base64")}'`;
}

function isInlineScript(script: Element): boolean {
  if (script.closest("noscript")) return false;
  if (script.namespaceURI === "http://www.w3.org/1999/xhtml") return !script.hasAttribute("src");
  return (
    script.namespaceURI === "http://www.w3.org/2000/svg" &&
    !script.hasAttribute("href") &&
    !script.hasAttributeNS("http://www.w3.org/1999/xlink", "href")
  );
}

it("inserts exactly the scripts of every exported page in its first head node", async () => {
  const files = listOutFiles().filter((path) => /\.html$/i.test(path));
  expect(files).toEqual(
    expect.arrayContaining(["index.html", "404.html", "404/index.html", "_not-found/index.html"]),
  );

  for (const file of files) {
    const document = new DOMParser().parseFromString(readOutText(file), "text/html");
    const policies = Array.from(document.querySelectorAll("meta[http-equiv]")).filter(
      (meta) =>
        !meta.closest("noscript") &&
        meta.getAttribute("http-equiv")?.toLowerCase() === "content-security-policy",
    );
    expect(policies, file).toHaveLength(1);
    expect(policies[0], file).toBe(document.head.firstChild);

    const scripts = Array.from(document.querySelectorAll("script")).filter(isInlineScript);
    const hashes = new Set(await Promise.all(scripts.map(scriptHash)));
    const sources = policies[0]?.getAttribute("content")?.split(" ") ?? [];
    expect(sources.slice(0, 2), file).toEqual(["script-src", "'self'"]);
    expect(sources.slice(2).sort(), file).toEqual([...hashes].sort());
  }
});

it("exports the dotted page payload requested by Next client navigation", () => {
  const files = listOutFiles();
  expect(files).toContain("en/about/__next.$d$lang.about.__PAGE__.txt");
  expect(readOutText("en/about/__next.$d$lang.about.__PAGE__.txt")).not.toBe("");
});
