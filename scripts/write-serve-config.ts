import { readFileSync, writeFileSync } from "node:fs";

type Header = { key: string; value: string };
type HeaderRule = { source: string; headers: Header[] };
type VercelConfig = { headers?: HeaderRule[] };
export type ServeConfig = { headers: HeaderRule[] };

const VERCEL_ALL_PATHS = "/(.*)";
const SERVE_ALL_PATHS = "**";

export function toServeConfig(vercel: VercelConfig): ServeConfig {
  return {
    headers: (vercel.headers ?? []).map((rule) => {
      if (rule.source !== VERCEL_ALL_PATHS) {
        throw new Error(`Unsupported vercel.json header source for local serving: ${rule.source}`);
      }
      return {
        source: SERVE_ALL_PATHS,
        headers: rule.headers.map(({ key, value }) => ({ key, value })),
      };
    }),
  };
}

if (import.meta.main) {
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as VercelConfig;
  writeFileSync("out/serve.json", `${JSON.stringify(toServeConfig(vercel), null, 2)}\n`);
  console.log("wrote out/serve.json from vercel.json");
}
