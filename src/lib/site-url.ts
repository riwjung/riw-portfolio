const envName = "NEXT_PUBLIC_SITE_URL";

export function parseSiteUrl(raw: string | undefined): string {
  if (raw && /^https:\/\/[^/?#\\\s@]+\/?$/i.test(raw) && raw.trim() === raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && url.hostname) return url.origin;
    } catch {
      // Invalid authority, including malformed port numbers.
    }
  }
  throw new Error(`${envName} must be an HTTPS origin`);
}

export function getSiteUrl(): string {
  return parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
}

export function absoluteUrl(path: string): string {
  if (!path.startsWith("/") || /\/\/|\\/.test(path))
    throw new Error("Expected an absolute site path");
  return getSiteUrl() + path;
}
