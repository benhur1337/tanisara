import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bookHref, href } from "@/components/links";
import { Photo } from "@/components/Photo";
import { Prose } from "@/components/Prose";
import { TripPrice } from "@/components/TripFacts";
import { getStories, getStory, getTrips } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatDate, hasLocale, locales, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateStaticParams() {
  const stories = await getStories();
  return locales.flatMap((lang) => stories.map((s) => ({ lang, slug: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/explore/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const story = await getStory(slug);
  if (!story) return {};
  return {
    title: t(story.title, lang),
    description: t(story.excerpt, lang),
    alternates: alternates(lang, `/explore/${slug}`),
  };
}

export default async function StoryPage({ params }: PageProps<"/[lang]/explore/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const story = await getStory(slug);
  if (!story) notFound();
  const dict = getDictionary(lang);
  const trips = (await getTrips()).filter((tr) => story.relatedTrips.includes(tr.slug));

  return (
    <article className="mx-auto max-w-3xl px-5 pt-8 sm:px-8 sm:pt-12">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={href(lang, "/explore")} className="link">
          {dict.explore.back}
        </Link>
      </nav>
      <p className="mt-6 text-sm text-muted">
        <span className="font-medium text-valley">{dict.explore.kinds[story.kind]}</span>,{" "}
        <time dateTime={story.date}>{formatDate(story.date, lang)}</time>
      </p>
      <h1 className="mt-2">{t(story.title, lang)}</h1>
      <Photo photo={story.photo} lang={lang} sizes="(min-width: 768px) 48rem, 100vw" priority className="mt-6 rounded-2xl" ratio="aspect-[16/9]" />
      <Prose text={t(story.body, lang)} className="mt-8 text-lg" />

      {trips.length > 0 && (
        <aside aria-labelledby="trips-heading" className="mt-12 rounded-2xl bg-paper p-6">
          <h2 id="trips-heading" className="text-2xl">
            {dict.explore.relatedTrips}
          </h2>
          <ul className="mt-4 space-y-6">
            {trips.map((trip) => (
              <li key={trip.slug}>
                <h3>
                  <Link href={href(lang, `/trips/${trip.slug}`)} className="link">
                    {dict.trips.trip} {trip.code}: {t(trip.title, lang)}
                  </Link>
                </h3>
                <div className="mt-1">
                  <TripPrice trip={trip} lang={lang} />
                </div>
                <Link href={bookHref(lang, `trip:${trip.slug}`)} className="btn-primary mt-3">
                  {dict.trips.request}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
