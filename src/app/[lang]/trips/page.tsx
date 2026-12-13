import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bookHref, href } from "@/components/links";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { TripPrice } from "@/components/TripFacts";
import { getTrips } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatDate, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/trips">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.trips.title, description: dict.trips.intro, alternates: alternates(lang, "/trips") };
}

export default async function TripsPage({ params }: PageProps<"/[lang]/trips">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const trips = await getTrips();

  return (
    <>
      <PageIntro title={dict.trips.title}>
        <p>{dict.trips.intro}</p>
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ul className="grid gap-8 md:grid-cols-3">
          {trips.map((trip) => {
            const notice = trip.notices[0];
            return (
              <li key={trip.slug} className="flex flex-col overflow-hidden rounded-2xl bg-paper">
                <Photo photo={trip.photos[0]} lang={lang} sizes="(min-width: 768px) 33vw, 100vw" />
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-display text-peacock">
                    {dict.trips.trip} {trip.code}
                  </p>
                  <h2 className="mt-1 text-2xl">
                    <Link href={href(lang, `/trips/${trip.slug}`)} className="no-underline hover:text-peacock">
                      {t(trip.title, lang)}
                    </Link>
                  </h2>
                  <p className="mt-2 text-muted">{t(trip.summary, lang)}</p>
                  <div className="mt-4">
                    <TripPrice trip={trip} lang={lang} />
                  </div>
                  {notice && (
                    <p className="mt-4 border-l-4 border-laterite bg-laterite-soft/60 px-3 py-2 text-sm">
                      <span className="font-medium">
                        {dict.trips.latestNotice}, <time dateTime={notice.date}>{formatDate(notice.date, lang)}</time>:
                      </span>{" "}
                      {t(notice.text, lang)}
                    </p>
                  )}
                  <div className="mt-auto flex flex-col gap-2 pt-6">
                    <Link href={bookHref(lang, `trip:${trip.slug}`)} className="btn-primary">
                      {dict.trips.request}
                    </Link>
                    <Link href={href(lang, `/trips/${trip.slug}`)} className="btn-secondary">
                      {dict.trips.seeTrip}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="measure mt-8 text-muted">{dict.trips.smallGroups}</p>
      </div>
    </>
  );
}
