/**
 * Absolute base URL for redirects (auth emails, Stripe success/cancel URLs).
 * Production: set NEXT_PUBLIC_SITE_URL. Vercel previews fall back to the branch URL.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelEnv = process.env.VERCEL_ENV;

  let url: string;
  if (vercelEnv === "preview" && process.env.VERCEL_BRANCH_URL) url = `https://${process.env.VERCEL_BRANCH_URL}`;
  else if (explicit) url = explicit;
  else if (process.env.VERCEL_PROJECT_PRODUCTION_URL) url = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  else url = "http://localhost:3000";

  return url.replace(/\/+$/, "");
}

/** Only allow same-origin relative paths as post-login redirects (prevents open redirects). */
export function safeNextPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
