const DEFAULT_SITE_URL = "http://localhost:3000";

function isLoopbackHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]"
  );
}

function parseUrl(value: string | undefined): URL | null {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  try {
    return new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
}

/**
 * Single source of truth for the canonical site URL used by metadata,
 * JSON-LD, the sitemap, and same-origin checks.
 *
 * On Vercel a loopback `APP_URL` (often copied from `.env.example`) is ignored
 * so production metadata can never point at localhost. When `APP_URL` is not
 * configured we fall back to Vercel's own production/deployment hostname.
 */
export function resolveSiteUrl(): URL {
  const configured = parseUrl(process.env.APP_URL);
  const deployed = Boolean(process.env.VERCEL);

  if (configured && !(deployed && isLoopbackHost(configured.hostname))) {
    return configured;
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const vercelUrl = parseUrl(vercelHost);

  if (vercelUrl) {
    return vercelUrl;
  }

  return new URL(DEFAULT_SITE_URL);
}
