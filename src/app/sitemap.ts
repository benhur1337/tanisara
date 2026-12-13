import type { MetadataRoute } from "next";
import { getSettings, getStories, getTrips } from "@/lib/content";
import { locales } from "@/lib/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [settings, trips, stories] = await Promise.all([getSettings(), getTrips(), getStories()]);
  const paths = [
    "",
    "/cafe",
    "/stay",
    "/trips",
    ...trips.map((t) => `/trips/${t.slug}`),
    "/explore",
    ...stories.map((s) => `/explore/${s.slug}`),
    "/book",
    ...(settings.shopMode !== "hidden" ? ["/shop"] : []),
    "/contact",
    "/privacy",
    "/booking-policy",
  ];
  return paths.flatMap((p) =>
    locales.map((lang) => ({
      url: `${base}/${lang}${p}`,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
    })),
  );
}
