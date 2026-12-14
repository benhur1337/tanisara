import { FOOTER_SLUG, NAVBAR_SLUG } from "papacms-core";

/**
 * The site is Thai first with a full English copy. Each language is its own
 * set of CMS pages: /th/... and /en/... are ordinary page slugs in the
 * database, so the catch-all route needs no locale logic of its own.
 */
export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** The language a path belongs to: /en/... is English, everything else Thai. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1] ?? "";
  return hasLocale(first) ? first : defaultLocale;
}

export function otherLocale(lang: Locale): Locale {
  return lang === "th" ? "en" : "th";
}

/** The same page in the other language: /th/stay <-> /en/stay. */
export function alternatePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (hasLocale(parts[1] ?? "")) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}`;
}

/**
 * Chrome documents per language. Thai uses papacms-core's reserved slugs as
 * they are; English adds a suffix. All of them start with "/__", which the
 * catch-all never routes and the dashboard never lists.
 */
export function navbarSlug(lang: Locale): string {
  return lang === defaultLocale ? NAVBAR_SLUG : `${NAVBAR_SLUG}-${lang}`;
}

export function footerSlug(lang: Locale): string {
  return lang === defaultLocale ? FOOTER_SLUG : `${FOOTER_SLUG}-${lang}`;
}

export function isReservedSlug(slug: string): boolean {
  return slug.startsWith("/__");
}

/** Interface text that lives in code rather than in CMS documents. */
export const ui = {
  th: {
    siteName: "ธนิสราฟาร์ม",
    tagline: "คาเฟ่ แคมป์ปิ้ง โฮมสเตย์ และทริปนำเที่ยว ในหุบเขาลำพญากลาง",
    home: "หน้าแรก",
    menu: "เมนู",
    closeMenu: "ปิดเมนู",
    skip: "ข้ามไปยังเนื้อหา",
    book: "จอง",
    switchTo: "EN",
    switchLabel: "Read this page in English",
    place: "ลำพญากลาง · มวกเหล็ก · สระบุรี",
    notFoundTitle: "ไม่พบหน้านี้",
    notFoundText: "หน้านี้ไม่มีอยู่หรือถูกย้ายไปแล้ว",
    backHome: "กลับหน้าแรก",
  },
  en: {
    siteName: "tanisaraCafe",
    tagline: "Café, camping, homestay and guided local trips in the Lamphayaklang valley",
    home: "Home",
    menu: "Menu",
    closeMenu: "Close menu",
    skip: "Skip to content",
    book: "Book",
    switchTo: "ไทย",
    switchLabel: "อ่านหน้านี้เป็นภาษาไทย",
    place: "Lamphayaklang · Muak Lek · Saraburi",
    notFoundTitle: "Page not found",
    notFoundText: "This page doesn't exist or has moved.",
    backHome: "Back to home",
  },
} as const;
