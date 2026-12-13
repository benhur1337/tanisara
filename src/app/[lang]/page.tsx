import Link from "next/link";
import { notFound } from "next/navigation";
import { Hours } from "@/components/Hours";
import { bookHref, href } from "@/components/links";
import { Photo } from "@/components/Photo";
import { Ridge } from "@/components/Ridge";
import { getCafe, getHome, getSettings, getStays, getStories, getTrips } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatBaht, formatDate, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { alternates: alternates(lang, "") };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [home, cafe, settings, stays, trips, stories] = await Promise.all([
    getHome(),
    getCafe(),
    getSettings(),
    getStays(),
    getTrips(),
    getStories(),
  ]);
  const camping = stays.find((s) => s.id === "camping");
  const homestay = stays.find((s) => s.id === "homestay");
  const fromPrice = trips.length ? Math.min(...trips.map((tr) => tr.pricePerPerson)) : null;

  return (
    <>
      {/* Hero: the valley photograph, cut along the ridgeline of the hills. */}
      <section className="relative isolate overflow-hidden bg-valley">
        <Photo
          photo={home.heroImage}
          lang={lang}
          sizes="100vw"
          ratio=""
          priority
          className="absolute! inset-0 -z-10"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-valley/90 via-valley/45 to-valley/0" />
        <div className="mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end px-5 pt-32 pb-24 sm:px-8 sm:pb-32">
          <h1 className="max-w-3xl text-white">{t(home.heroTitle, lang)}</h1>
          <p className="measure mt-4 text-lg text-white/90">{t(home.heroText, lang)}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={href(lang, "/cafe")} className="btn-light">
              {dict.home.visitCafe}
            </Link>
            <Link
              href={href(lang, "/explore")}
              className="btn border-2 border-white/80 text-white hover:bg-white hover:text-valley"
            >
              {dict.home.explore}
            </Link>
          </div>
        </div>
        <Ridge className="absolute inset-x-0 bottom-[-1px] h-12 text-mist sm:h-20" />
      </section>

      <section aria-labelledby="hours-heading" className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-b border-line pb-6">
          <h2 id="hours-heading" className="text-lg">
            {dict.home.openToday}
          </h2>
          <Hours hours={settings.hours} lang={lang} />
        </div>
      </section>

      <section aria-labelledby="offers-heading" className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <h2 id="offers-heading" className="max-w-2xl">
          {dict.home.offersTitle}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 md:grid-rows-2">
          <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-paper md:row-span-2">
            {cafe.photos[0] && (
              <Photo photo={cafe.photos[0]} lang={lang} sizes="(min-width: 768px) 50vw, 100vw" ratio="aspect-[4/3] md:aspect-auto md:flex-1" />
            )}
            <div className="p-6">
              <h3 className="text-2xl">
                <Link href={href(lang, "/cafe")} className="no-underline after:absolute after:inset-0">
                  {dict.nav.cafe}
                </Link>
              </h3>
              <p className="mt-1 text-muted">{dict.home.cafeCard}</p>
              <p className="link mt-3 inline-block">{dict.home.seeCafe}</p>
            </div>
          </article>
          {camping && (
            <article className="relative grid grid-cols-[2fr_3fr] overflow-hidden rounded-2xl bg-paper">
              <Photo photo={camping.photos[0]} lang={lang} sizes="(min-width: 768px) 20vw, 40vw" ratio="h-full min-h-40" />
              <div className="p-5">
                <h3>
                  <Link href={href(lang, "/stay")} className="no-underline after:absolute after:inset-0">
                    {dict.nav.stay}
                  </Link>
                </h3>
                <p className="mt-1 text-muted">
                  {dict.home.stayCard(camping.capacity.units, homestay?.capacity.units ?? 1)}
                </p>
                <p className="link mt-2 inline-block">{dict.home.seeStay}</p>
              </div>
            </article>
          )}
          {trips[0] && (
            <article className="relative grid grid-cols-[2fr_3fr] overflow-hidden rounded-2xl bg-paper">
              <Photo photo={trips[0].photos[0]} lang={lang} sizes="(min-width: 768px) 20vw, 40vw" ratio="h-full min-h-40" />
              <div className="p-5">
                <h3>
                  <Link href={href(lang, "/trips")} className="no-underline after:absolute after:inset-0">
                    {dict.nav.trips}
                  </Link>
                </h3>
                <p className="mt-1 text-muted">
                  {fromPrice !== null ? dict.home.tripsCard(formatBaht(fromPrice, lang)) : ""}
                </p>
                <p className="link mt-2 inline-block">{dict.home.seeTrips}</p>
              </div>
            </article>
          )}
        </div>
      </section>

      <section aria-labelledby="book-heading" className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <div className="rounded-2xl bg-peacock px-6 py-8 text-white sm:px-10 sm:py-10">
          <h2 id="book-heading" className="text-white">
            {dict.home.bookCta}
          </h2>
          <p className="measure mt-2 text-white/90">{dict.home.bookText}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {stays.map((s) => (
              <Link
                key={s.id}
                href={bookHref(lang, s.id)}
                className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-4 text-white no-underline hover:bg-white/25"
              >
                {t(s.title, lang)}
              </Link>
            ))}
            {trips.map((tr) => (
              <Link
                key={tr.slug}
                href={bookHref(lang, `trip:${tr.slug}`)}
                className="inline-flex min-h-11 items-center rounded-full bg-white/15 px-4 text-white no-underline hover:bg-white/25"
              >
                {dict.trips.trip} {tr.code}
              </Link>
            ))}
          </div>
          <Link href={bookHref(lang)} className="btn mt-6 bg-white text-peacock-dark hover:bg-mist">
            {dict.nav.book}
          </Link>
        </div>
      </section>

      {stories.length > 0 && (
        <section aria-labelledby="stories-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
          <h2 id="stories-heading">{dict.home.latestFrom}</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {stories.slice(0, 3).map((s) => (
              <li key={s.slug} className="relative py-5 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-6">
                <p className="text-sm text-muted">
                  <time dateTime={s.date}>{formatDate(s.date, lang)}</time>
                </p>
                <div>
                  <h3>
                    <Link href={href(lang, `/explore/${s.slug}`)} className="no-underline after:absolute after:inset-0 hover:text-peacock">
                      {t(s.title, lang)}
                    </Link>
                  </h3>
                  <p className="measure mt-1 text-muted">{t(s.excerpt, lang)}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5">
            <Link href={href(lang, "/explore")} className="link">
              {dict.home.allStories}
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
