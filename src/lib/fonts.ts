// Each Thai-capable family is loaded as two next/font/local calls, one per subset. next/font cannot
// set a unicode-range per file, so globals.css lists the Latin face first and the Thai face second,
// and the browser picks the face for each glyph. IBM Plex Mono has no Thai glyphs and loads Latin only.

import localFont from "next/font/local";

const baiJamjureeLatin = localFont({
  src: [
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bai-jamjuree",
  display: "swap",
  preload: false,
  fallback: [],
});

const baiJamjureeThai = localFont({
  src: [
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/bai-jamjuree/bai-jamjuree-thai-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bai-jamjuree-th",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const plexSansThaiLatin = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-plex-sans-thai",
  display: "swap",
  preload: false,
  fallback: [],
});

const plexSansThaiThai = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/ibm-plex-sans-thai/ibm-plex-sans-thai-thai-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-plex-sans-thai-th",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const plexMono = localFont({
  src: [
    {
      path: "../../fonts/ibm-plex-mono/ibm-plex-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
  fallback: [],
});

export const fontVariableClassNames: string = [
  baiJamjureeLatin.variable,
  baiJamjureeThai.variable,
  plexSansThaiLatin.variable,
  plexSansThaiThai.variable,
  plexMono.variable,
].join(" ");
