import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bookHref, href } from "@/components/links";
import { Photo } from "@/components/Photo";
import { Prose } from "@/components/Prose";
import { TripPrice } from "@/components/TripFacts";
import { getStories, getTrip, getTrips } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatDate, hasLocale, locales, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateStaticParams() {
  const trips = await getTrips();
  return locales.flatMap((lang) => trips.map((trip) => ({ lang, slug: trip.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/trips/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const trip = await getTrip(slug);
  if (!trip) return {};
  return {
    title: t(trip.title, lang),
    description: t(trip.summary, lang),
    alternates: alternates(lang, `/trips/${slug}`),
  };
}

export default async function TripPage({ params }: PageProps<"/[lang]/trips/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const trip = await getTrip(slug);
  if (!trip) notFound();
  const dict = getDictionary(lang);
  const stories = (await getStories()).filter((s) => s.relatedTrips.includes(trip.slug));

  const facts = [
    [dict.trips.meetingPoint, trip.meetingPoint],
    [dict.trips.duration, trip.duration],
    [dict.trips.departure, trip.departureTimes],
    [dict.trips.availability, trip.availability],
    [dict.trips.suitability, trip.suitability],
  ] as const;

  return (
    <article className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={href(lang, "/trips")} className="link">
          {dict.trips.allTrips}
        </Link>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="font-display text-lg text-peacock">
            {dict.trips.trip} {trip.code}
          </p>
          <h1 className="mt-1">{t(trip.title, lang)}</h1>
          {/* On phones, lead with the price and the request button; the full box follows below. */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden">
            <TripPrice trip={trip} lang={lang} />
            <Link href={bookHref(lang, `trip:${trip.slug}`)} className="btn-primary">
              {dict.trips.request}
            </Link>
          </div>
          <Photo photo={trip.photos[0]} lang={lang} sizes="(min-width: 1024px) 60vw, 100vw" priority className="mt-6 rounded-2xl" ratio="aspect-[16/10]" />
          <Prose text={t(trip.description, lang)} className="mt-6 text-lg" />

          {trip.notices.length > 0 && (
            <section aria-labelledby="notices-heading" className="mt-10">
              <h2 id="notices-heading" className="text-2xl">
                {dict.trips.notices}
              </h2>
              <ul className="mt-3 space-y-3">
                {trip.notices.map((n) => (
                  <li key={n.date + n.text.en} className="border-l-4 border-laterite bg-laterite-soft/60 px-4 py-3">
                    <p className="text-sm font-medium text-laterite">
                      <time dateTime={n.date}>{formatDate(n.date, lang)}</time>
                    </p>
                    <p>{t(n.text, lang)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-paper p-6">
            <TripPrice trip={trip} lang={lang} large />
            <h2 className="mt-6 text-xl">{dict.trips.included}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-valley">
              {trip.inclusions.map((inc) => (
                <li key={inc.en}>{t(inc, lang)}</li>
              ))}
            </ul>
            <dl className="mt-6 space-y-4 border-t border-line pt-5">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd>{t(value, lang)}</dd>
                </div>
              ))}
            </dl>
            <Link href={bookHref(lang, `trip:${trip.slug}`)} className="btn-primary mt-6 w-full">
              {dict.trips.request}
            </Link>
            <p className="mt-3 text-sm text-muted">{dict.trips.smallGroups}</p>
          </div>
        </aside>
      </div>

      {stories.length > 0 && (
        <section aria-labelledby="stories-heading" className="mt-16">
          <h2 id="stories-heading" className="text-2xl">
            {dict.trips.relatedStories}
          </h2>
          <ul className="mt-3 space-y-2">
            {stories.map((s) => (
              <li key={s.slug}>
                <Link href={href(lang, `/explore/${s.slug}`)} className="link">
                  {t(s.title, lang)}
                </Link>{" "}
                <span className="text-sm text-muted">
                  <time dateTime={s.date}>{formatDate(s.date, lang)}</time>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
