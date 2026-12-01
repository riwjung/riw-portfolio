import { constants, copyFileSync, existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

type PrerenderManifest = { routes: Record<string, { dataRoute: string | null }> };
const producerSuffix = ".segment.rsc";

function relativeRoute(path: string): string {
  if (path === "/") return "";
  const route = path.slice(1);
  const invalidPart = route
    .split("/")
    .some((part) => !part || /^\.\.? *$/.test(part) || part.includes("\\") || part.includes(":"));
  if (!path.startsWith("/") || invalidPart) {
    throw new Error(`Unexpected Next.js route path: ${path}`);
  }
  return route;
}

export function publishDottedSegmentFiles(outDir: string, nextDir: string): number {
  const manifest = JSON.parse(
    readFileSync(join(nextDir, "prerender-manifest.json"), "utf8"),
  ) as PrerenderManifest;
  let copied = 0;

  for (const [route, { dataRoute }] of Object.entries(manifest.routes)) {
    if (route === "/_global-error" || !dataRoute?.endsWith(".rsc")) continue;
    const routeOutput = join(outDir, relativeRoute(route));
    const stem = relativeRoute(dataRoute.slice(0, -4));
    const producers = join(nextDir, "server", "app", `${stem}.segments`);
    if (!existsSync(producers)) continue;

    // Windows exports the path separators as directories. The router requests dots.
    for (const entry of readdirSync(producers, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(producerSuffix)) continue;
      const producer = join(entry.parentPath, entry.name);
      const segment = relative(producers, producer).slice(0, -producerSuffix.length);
      const parts = segment.split(sep);
      if (parts.length === 1) continue;
      const source = join(routeOutput, `__next.${segment}.txt`);
      const destination = join(routeOutput, `__next.${parts.join(".")}.txt`);
      const expected = readFileSync(producer);
      const existing = lstatSync(destination, { throwIfNoEntry: false });

      if (existing) {
        if (!existing.isFile() || !expected.equals(readFileSync(destination))) {
          throw new Error(`Segment collision: ${destination}`);
        }
        continue;
      }
      if (!lstatSync(source, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`Missing exported segment: ${destination}`);
      }
      if (!expected.equals(readFileSync(source))) {
        throw new Error(`Unexpected exported segment contents: ${source}`);
      }
      copyFileSync(source, destination, constants.COPYFILE_EXCL);
      copied += 1;
    }
  }

  return copied;
}
