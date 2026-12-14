import type { MetadataRoute } from "next";
import { siteNoindex, siteUrl } from "@/lib/site-url";

// Read SITE_NOINDEX per request, so turning indexing on needs no rebuild.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // While the site is a private draft, ask search engines not to index it.
  if (siteNoindex()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
