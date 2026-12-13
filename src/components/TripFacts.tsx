import { getDictionary } from "@/lib/dictionary";
import { formatBaht, type Locale } from "@/lib/i18n";
import type { Trip } from "@/lib/types";

/** Price and group size, the two facts every trip listing leads with. */
export function TripPrice({ trip, lang, large = false }: { trip: Trip; lang: Locale; large?: boolean }) {
  const dict = getDictionary(lang);
  return (
    <p className="flex flex-wrap items-baseline gap-x-3">
      <span className={`font-display font-semibold text-valley ${large ? "text-3xl" : "text-2xl"}`}>
        {formatBaht(trip.pricePerPerson, lang)}
      </span>
      <span className="text-muted">{dict.trips.perPerson}</span>
      <span className="text-muted">
        {dict.trips.minGroup(trip.minGroup)}
        {trip.maxGroup ? `, ${dict.trips.maxGroup(trip.maxGroup).toLowerCase()}` : ""}
      </span>
    </p>
  );
}
