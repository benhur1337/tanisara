export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";

/** A bilingual text field, as stored in the content files. */
export type L10n = { th: string; en: string };

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Pick the text for a language, falling back to Thai (the primary language). */
export function t(value: L10n | undefined | null, lang: Locale): string {
  if (!value) return "";
  return value[lang] || value.th || value.en || "";
}

export function otherLocale(lang: Locale): Locale {
  return lang === "th" ? "en" : "th";
}

export function formatDate(iso: string, lang: Locale, opts?: Intl.DateTimeFormatOptions): string {
  const d = new Date(`${iso}T00:00:00+07:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Bangkok",
    ...opts,
  }).format(d);
}

export function formatBaht(amount: number, lang: Locale): string {
  const n = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-GB").format(amount);
  return lang === "th" ? `${n} บาท` : `THB ${n}`;
}

/** Split a multi-paragraph text field on blank lines. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
