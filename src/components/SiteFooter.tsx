import Link from "next/link";
import { getDictionary } from "@/lib/dictionary";
import { t, type Locale } from "@/lib/i18n";
import type { Settings } from "@/lib/types";
import { Hours } from "./Hours";
import { href } from "./links";
import { Ridge } from "./Ridge";

export function SiteFooter({ lang, settings }: { lang: Locale; settings: Settings }) {
  const dict = getDictionary(lang);
  return (
    <footer className="mt-20 text-mist">
      <Ridge className="h-10 text-valley sm:h-16" />
      <div className="bg-valley">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-6 pb-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-medium text-white">{t(settings.siteName, lang)}</p>
            <p className="measure mt-2 text-mist/85">{dict.footer.about}</p>
            <p className="mt-4">
              <a href={`tel:${settings.phoneIntl}`} className="text-white underline decoration-mist/40 hover:decoration-white">
                {settings.phoneDisplay}
              </a>
              <br />
              <a href={`mailto:${settings.email}`} className="break-all text-white underline decoration-mist/40 hover:decoration-white">
                {settings.email}
              </a>
            </p>
          </div>
          <div>
            <h2 className="text-lg text-white">{dict.contact.hours}</h2>
            <Hours hours={settings.hours} lang={lang} className="mt-2 text-mist/90" />
            <h2 className="mt-6 text-lg text-white">{dict.footer.follow}</h2>
            <ul className="mt-2 space-y-1">
              <li>
                <a href={settings.social.communityFacebook} className="text-white underline decoration-mist/40 hover:decoration-white" rel="noopener">
                  {dict.contact.facebook}
                </a>
              </li>
              <li>
                <a href={settings.social.cafeFacebook} className="text-mist/90 underline decoration-mist/30 hover:decoration-white" rel="noopener">
                  {dict.contact.cafeFacebook}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="text-lg text-white">{dict.footer.policies}</h2>
            <ul className="mt-2 space-y-1">
              <li>
                <Link href={href(lang, "/booking-policy")} className="text-white underline decoration-mist/40 hover:decoration-white">
                  {dict.nav.bookingPolicy}
                </Link>
              </li>
              <li>
                <Link href={href(lang, "/privacy")} className="text-white underline decoration-mist/40 hover:decoration-white">
                  {dict.nav.privacy}
                </Link>
              </li>
            </ul>
            <p className="mt-6 text-sm text-mist/75">
              {t(settings.communityName, lang)}
              <br />
              {t(settings.location, lang)}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
