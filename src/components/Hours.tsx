import { t, type Locale } from "@/lib/i18n";
import type { Settings } from "@/lib/types";

export function Hours({ hours, lang, className = "" }: { hours: Settings["hours"]; lang: Locale; className?: string }) {
  return (
    <dl className={`grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 ${className}`}>
      {hours.map((h) => (
        <div key={h.days.en} className="contents">
          <dt>{t(h.days, lang)}</dt>
          <dd className="font-medium tabular-nums">
            {h.open}–{h.close}
          </dd>
        </div>
      ))}
    </dl>
  );
}
