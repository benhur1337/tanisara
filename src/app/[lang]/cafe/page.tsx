import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/ContactActions";
import { Hours } from "@/components/Hours";
import { href } from "@/components/links";
import { MapEmbed } from "@/components/MapEmbed";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { Prose } from "@/components/Prose";
import { getCafe, getMenu, getSettings } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatBaht, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/cafe">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const cafe = await getCafe();
  return {
    title: getDictionary(lang).cafe.title,
    description: t(cafe.intro, lang),
    alternates: alternates(lang, "/cafe"),
  };
}

export default async function CafePage({ params }: PageProps<"/[lang]/cafe">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [cafe, menu, settings] = await Promise.all([getCafe(), getMenu(), getSettings()]);
  const [lead, ...rest] = cafe.photos;

  return (
    <>
      <PageIntro title={`${dict.cafe.title} ${t(settings.siteName, lang)}`}>
        <p>{t(cafe.intro, lang)}</p>
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {lead && (
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <Photo photo={lead} lang={lang} sizes="(min-width: 640px) 66vw, 100vw" priority className="rounded-2xl" ratio="aspect-[4/3] sm:aspect-auto sm:h-full" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
              {rest.map((p) => (
                <Photo key={p.src + p.alt.en} photo={p} lang={lang} sizes="(min-width: 640px) 33vw, 50vw" className="rounded-2xl" />
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 grid gap-12 lg:grid-cols-[3fr_2fr]">
          <section aria-labelledby="menu-heading">
            <h2 id="menu-heading">{dict.cafe.menu}</h2>
            {t(menu.note, lang) && <p className="mt-2 text-sm text-laterite">{t(menu.note, lang)}</p>}
            <div className="mt-6 space-y-8">
              {menu.sections.map((section) => (
                <div key={section.title.en}>
                  <h3 className="border-b-2 border-valley pb-1">{t(section.title, lang)}</h3>
                  <ul className="divide-y divide-line">
                    {section.items.map((item) => (
                      <li key={item.name.en} className="flex items-baseline gap-4 py-3">
                        <div className="flex-1">
                          <p className="font-medium">{t(item.name, lang)}</p>
                          {t(item.description, lang) && <p className="text-sm text-muted">{t(item.description, lang)}</p>}
                        </div>
                        {item.price !== null && (
                          <p className="font-display text-valley tabular-nums">{formatBaht(item.price, lang)}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-10">
            <section aria-labelledby="hours-heading" className="rounded-2xl bg-paper p-6">
              <h2 id="hours-heading" className="text-2xl">
                {dict.cafe.hours}
              </h2>
              <Hours hours={settings.hours} lang={lang} className="mt-3 text-lg" />
            </section>
            <section aria-labelledby="also-heading">
              <h2 id="also-heading" className="text-2xl">
                {dict.cafe.alsoHere}
              </h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link href={href(lang, "/stay")} className="link text-lg">
                    {dict.cafe.stayLink}
                  </Link>
                </li>
                <li>
                  <Link href={href(lang, "/trips")} className="link text-lg">
                    {dict.cafe.tripsLink}
                  </Link>
                </li>
              </ul>
            </section>
          </aside>
        </div>

        <section aria-labelledby="directions-heading" className="mt-16 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="directions-heading">{dict.cafe.directions}</h2>
            <p className="mt-2 text-muted">{t(settings.address, lang)}</p>
            <Prose text={t(cafe.directions, lang)} className="mt-4" />
            <h3 className="mt-8">{dict.cafe.contact}</h3>
            <div className="mt-3">
              <ContactActions settings={settings} lang={lang} />
            </div>
          </div>
          <MapEmbed map={settings.map} lang={lang} />
        </section>
      </div>
    </>
  );
}
