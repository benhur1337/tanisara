import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/ContactActions";
import { Hours } from "@/components/Hours";
import { bookHref } from "@/components/links";
import { MapEmbed } from "@/components/MapEmbed";
import { PageIntro } from "@/components/PageIntro";
import { getSettings } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.contact.title, description: dict.contact.intro, alternates: alternates(lang, "/contact") };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSettings();

  return (
    <>
      <PageIntro title={dict.contact.title}>
        <p>{dict.contact.intro}</p>
      </PageIntro>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <div className="space-y-10">
          <ContactActions settings={settings} lang={lang} />
          <section aria-labelledby="hours-heading">
            <h2 id="hours-heading" className="text-2xl">
              {dict.contact.hours}
            </h2>
            <Hours hours={settings.hours} lang={lang} className="mt-3 text-lg" />
          </section>
          <section aria-labelledby="address-heading">
            <h2 id="address-heading" className="text-2xl">
              {dict.contact.address}
            </h2>
            <address className="mt-2 not-italic">{t(settings.address, lang)}</address>
          </section>
          <Link href={bookHref(lang)} className="btn-primary">
            {dict.contact.bookInstead}
          </Link>
        </div>
        <section aria-labelledby="map-heading">
          <h2 id="map-heading" className="sr-only">
            {dict.contact.map}
          </h2>
          <MapEmbed map={settings.map} lang={lang} />
        </section>
      </div>
    </>
  );
}
