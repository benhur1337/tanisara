import type { MetadataRoute } from "next";
import { getAllPages } from "@/lib/actions";
import { alternatePath, hasLocale, locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site-url";

// Pages are database rows, so the sitemap is built per request.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = await getAllPages();
  const slugs = new Set(pages.map((page) => page.slug));

  return pages
    .filter((page) => hasLocale(page.slug.split("/")[1] ?? ""))
    .map((page) => ({
      url: `${base}${page.slug}`,
      lastModified: page.updatedAt,
      alternates: {
        languages: Object.fromEntries(
          locales
            .map((lang) => [lang, alternatePath(page.slug, lang)] as const)
            .filter(([, path]) => slugs.has(path))
            .map(([lang, path]) => [lang, `${base}${path}`]),
        ),
      },
    }));
}
