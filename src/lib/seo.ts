import type { Metadata } from "next";
import type { Locale } from "./i18n";

/** Canonical and hreflang links, so each language version is indexed as its own page. */
export function alternates(lang: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: `/${lang}${path}`,
    languages: { th: `/th${path}`, en: `/en${path}`, "x-default": `/th${path}` },
  };
}
