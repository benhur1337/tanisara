import { getDictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import type { Settings } from "@/lib/types";
import { mapEmbed, mapLink } from "./links";

export function MapEmbed({ map, lang }: { map: Settings["map"]; lang: Locale }) {
  const dict = getDictionary(lang);
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-line bg-valley-soft">
        <iframe
          title={dict.contact.mapTitle}
          src={mapEmbed(map)}
          className="block aspect-[4/3] w-full sm:aspect-[16/10]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={mapLink(map)} className="btn-secondary min-h-11" rel="noopener">
          {dict.contact.openMap}
        </a>
        {!map.verified && <p className="text-sm text-laterite">{dict.contact.mapUnverified}</p>}
      </div>
    </div>
  );
}
