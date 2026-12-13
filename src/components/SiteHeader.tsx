import Link from "next/link";
import { getDictionary } from "@/lib/dictionary";
import { otherLocale, t, type Locale } from "@/lib/i18n";
import type { Settings } from "@/lib/types";
import { HeaderNav } from "./HeaderNav";
import { bookHref, href } from "./links";

export function SiteHeader({ lang, settings }: { lang: Locale; settings: Settings }) {
  const dict = getDictionary(lang);
  const items = [
    { href: href(lang, "/cafe"), label: dict.nav.cafe },
    { href: href(lang, "/stay"), label: dict.nav.stay },
    { href: href(lang, "/trips"), label: dict.nav.trips },
    { href: href(lang, "/explore"), label: dict.nav.exploreShort },
    ...(settings.shopMode !== "hidden" ? [{ href: href(lang, "/shop"), label: dict.nav.shop }] : []),
    { href: href(lang, "/contact"), label: dict.nav.contact },
  ];
  const secondaryName = t(settings.siteName, otherLocale(lang));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5 sm:px-8">
        {/* Wordmark stands in for the logo until Khun Thanon confirms one. */}
        <Link href={href(lang)} className="mr-auto flex flex-col leading-tight no-underline">
          <span className="font-display text-xl font-semibold text-valley">{t(settings.siteName, lang)}</span>
          <span className="text-xs text-muted">{secondaryName}</span>
        </Link>
        <HeaderNav
          lang={lang}
          items={items}
          book={{ href: bookHref(lang), label: dict.nav.book }}
          labels={{
            menu: dict.menu,
            close: dict.closeMenu,
            switchTo: dict.switchTo,
            switchToLabel: dict.switchToLabel,
          }}
        />
      </div>
    </header>
  );
}
