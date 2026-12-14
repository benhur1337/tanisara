/**
 * The site's public address, for canonical links and the sitemap.
 * Set NEXT_PUBLIC_SITE_URL once a domain is chosen; until then Vercel's
 * production domain is used, and localhost in development.
 */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/**
 * While the site is a private draft, ask search engines not to index it.
 * Hidden unless SITE_NOINDEX is explicitly "false".
 */
export function siteNoindex(): boolean {
  return process.env.SITE_NOINDEX !== "false";
}
