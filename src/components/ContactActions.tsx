import { getDictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import type { Settings } from "@/lib/types";

/** Click-to-call, email and social links. Facebook (Lamphayaklang Country) is the primary social channel. */
export function ContactActions({ settings, lang }: { settings: Settings; lang: Locale }) {
  const dict = getDictionary(lang);
  const { social } = settings;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      <li>
        <a href={`tel:${settings.phoneIntl}`} className="flex min-h-16 flex-col justify-center rounded-xl border-2 border-valley bg-paper px-4 py-2 no-underline hover:bg-valley-soft">
          <span className="text-sm text-muted">{dict.contact.call}</span>
          <span className="font-display text-xl text-valley tabular-nums">{settings.phoneDisplay}</span>
        </a>
      </li>
      <li>
        <a href={`mailto:${settings.email}`} className="flex min-h-16 flex-col justify-center rounded-xl border-2 border-valley bg-paper px-4 py-2 no-underline hover:bg-valley-soft">
          <span className="text-sm text-muted">{dict.contact.email}</span>
          <span className="font-display text-lg break-all text-valley">{settings.email}</span>
        </a>
      </li>
      {social.line && (
        <li>
          <a href={social.line} rel="noopener" className="flex min-h-16 items-center rounded-xl border-2 border-line bg-paper px-4 py-2 font-display text-lg text-valley no-underline hover:border-valley">
            {dict.contact.line}
          </a>
        </li>
      )}
      {social.messenger && (
        <li>
          <a href={social.messenger} rel="noopener" className="flex min-h-16 items-center rounded-xl border-2 border-line bg-paper px-4 py-2 font-display text-lg text-valley no-underline hover:border-valley">
            {dict.contact.messenger}
          </a>
        </li>
      )}
      <li className="sm:col-span-2">
        <a href={social.communityFacebook} rel="noopener" className="flex min-h-16 items-center rounded-xl bg-valley px-4 py-2 font-display text-lg text-white no-underline hover:bg-ink">
          {dict.contact.facebook}
        </a>
      </li>
      <li className="sm:col-span-2">
        <a href={social.cafeFacebook} rel="noopener" className="link">
          {dict.contact.cafeFacebook}
        </a>
      </li>
    </ul>
  );
}
