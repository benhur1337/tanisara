import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bookHref } from "@/components/links";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { getStays } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatBaht, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/stay">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.stay.title, description: dict.stay.intro, alternates: alternates(lang, "/stay") };
}

export default async function StayPage({ params }: PageProps<"/[lang]/stay">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const stays = await getStays();

  return (
    <>
      <PageIntro title={dict.stay.title}>
        <p>{dict.stay.intro}</p>
      </PageIntro>

      <nav aria-label={dict.stay.jumpTo} className="mx-auto max-w-6xl px-5 sm:px-8">
        <ul className="flex flex-wrap gap-2">
          {stays.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="btn-secondary min-h-11 px-5">
                {t(s.title, lang)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-6xl space-y-20 px-5 pt-12 sm:px-8">
        {stays.map((stay, i) => {
          const name = t(stay.title, lang);
          return (
            <section key={stay.id} id={stay.id} aria-labelledby={`${stay.id}-heading`} className="scroll-mt-24">
              <div className={`grid gap-8 lg:grid-cols-2 lg:items-start ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div className="grid gap-3">
                  {stay.photos.map((p, idx) => (
                    <Photo
                      key={p.src + idx}
                      photo={p}
                      lang={lang}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      ratio={idx === 0 ? "aspect-[4/3]" : "aspect-[16/7]"}
                      className="rounded-2xl"
                    />
                  ))}
                </div>
                <div>
                  <h2 id={`${stay.id}-heading`} className="text-3xl sm:text-4xl">
                    {name}
                  </h2>
                  <p className="mt-1 font-display text-lg text-muted">{t(stay.summary, lang)}</p>
                  <p className="measure mt-4">{t(stay.description, lang)}</p>

                  <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
                    <div className="bg-paper p-4">
                      <dt className="text-sm text-muted">{dict.stay.rate}</dt>
                      <dd className="font-display text-lg text-valley">
                        {stay.rate.amount !== null ? (
                          <>
                            {formatBaht(stay.rate.amount, lang)}{" "}
                            <span className="text-sm text-muted">{t(stay.rate.unit, lang)}</span>
                          </>
                        ) : (
                          t(stay.rate.note, lang) || dict.common.rateOnRequest
                        )}
                      </dd>
                    </div>
                    <div className="bg-paper p-4">
                      <dt className="text-sm text-muted">{dict.stay.capacity}</dt>
                      <dd className="font-display text-lg text-valley">{t(stay.capacity.label, lang)}</dd>
                    </div>
                    <div className="bg-paper p-4">
                      <dt className="text-sm text-muted">{dict.stay.checkIn}</dt>
                      <dd>{t(stay.checkIn, lang)}</dd>
                    </div>
                    <div className="bg-paper p-4">
                      <dt className="text-sm text-muted">{dict.stay.checkOut}</dt>
                      <dd>{t(stay.checkOut, lang)}</dd>
                    </div>
                  </dl>

                  <h3 className="mt-8">{dict.stay.facilities}</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-valley">
                    {stay.facilities.map((f) => (
                      <li key={f.en}>{t(f, lang)}</li>
                    ))}
                  </ul>

                  {t(stay.toConfirm, lang) && (
                    <p className="mt-6 border-l-4 border-straw bg-straw-soft/60 px-4 py-2 text-sm">{t(stay.toConfirm, lang)}</p>
                  )}

                  <Link href={bookHref(lang, stay.id)} className="btn-primary mt-8">
                    {dict.stay.request(name)}
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
