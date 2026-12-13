import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingForm, type BookingOption } from "@/components/BookingForm";
import { PageIntro } from "@/components/PageIntro";
import { getAvailability, getSettings, getStays, getTrips } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/book">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.book.title, description: dict.book.intro, alternates: alternates(lang, "/book") };
}

/** Reads ?item= on the server so links from Stay and Trip pages arrive preselected in the HTML. */
async function PreselectedForm({
  searchParams,
  ...props
}: Omit<Parameters<typeof BookingForm>[0], "initialItem"> & { searchParams: PageProps<"/[lang]/book">["searchParams"] }) {
  const item = (await searchParams).item;
  return <BookingForm {...props} initialItem={typeof item === "string" ? item : ""} />;
}

export default async function BookPage({ params, searchParams }: PageProps<"/[lang]/book">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [stays, trips, settings, availability] = await Promise.all([
    getStays(),
    getTrips(),
    getSettings(),
    getAvailability(),
  ]);

  const options: BookingOption[] = [
    ...stays.map((s) => ({
      value: s.id,
      label: t(s.title, lang),
      kind: "stay" as const,
      maxPitches: s.id === "camping" ? s.capacity.units : undefined,
    })),
    ...trips.map((tr) => ({
      value: `trip:${tr.slug}`,
      label: dict.book.tripOption(tr.code, t(tr.title, lang)),
      kind: "trip" as const,
      minGroup: tr.minGroup,
    })),
  ];
  const formProps = {
    lang,
    options,
    availability: settings.showAvailability ? availability : null,
    phone: { display: settings.phoneDisplay, intl: settings.phoneIntl },
  };

  return (
    <>
      <PageIntro title={dict.book.title}>
        <p>{dict.book.intro}</p>
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* The fallback is the same form without a preselection, so the page is never blank. */}
        <Suspense fallback={<BookingForm {...formProps} initialItem="" />}>
          <PreselectedForm {...formProps} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
