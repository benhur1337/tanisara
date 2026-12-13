import type { Locale } from "@/lib/i18n";

export const href = (lang: Locale, path = "") => `/${lang}${path}`;

export const bookHref = (lang: Locale, item?: string) =>
  item ? `/${lang}/book?item=${encodeURIComponent(item)}` : `/${lang}/book`;

export function mapLink(map: { query: string; lat: string; lng: string }): string {
  const q = map.lat && map.lng ? `${map.lat},${map.lng}` : map.query;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function mapEmbed(map: { query: string; lat: string; lng: string }): string {
  const q = map.lat && map.lng ? `${map.lat},${map.lng}` : map.query;
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;
}
