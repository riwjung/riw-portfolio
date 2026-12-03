import type { NextConfig } from "next";
import { getSiteUrl } from "./src/lib/site-url.ts";

getSiteUrl();

const nextConfig: NextConfig = {
  output: "export",
  compiler: { styledComponents: true },
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
