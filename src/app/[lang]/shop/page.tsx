import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { getProducts, getSettings } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatBaht, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.shop.title, description: dict.shop.comingSoon, alternates: alternates(lang, "/shop") };
}

export default async function ShopPage({ params }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  if (settings.shopMode === "hidden") notFound();

  const enquiryHref = (subject: string) => `mailto:${settings.email}?subject=${encodeURIComponent(subject)}`;

  if (settings.shopMode === "coming-soon") {
    return (
      <PageIntro title={dict.shop.comingSoonTitle}>
        <p>{dict.shop.comingSoon}</p>
        <a href={enquiryHref(dict.shop.enquire)} className="btn-primary mt-6">
          {dict.shop.enquire}
        </a>
      </PageIntro>
    );
  }

  const fulfilment = { collect: dict.shop.collect, delivery: dict.shop.delivery, both: dict.shop.both };
  const stockClass = {
    "in-stock": "bg-valley-soft text-valley",
    low: "bg-straw-soft text-ink",
    out: "bg-laterite-soft text-laterite",
  };

  return (
    <>
      <PageIntro title={dict.shop.title}>
        <p>{dict.shop.comingSoon}</p>
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="border-l-4 border-straw bg-straw-soft/60 px-4 py-2 text-sm">{dict.shop.previewNote}</p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug} className="flex flex-col overflow-hidden rounded-2xl bg-paper">
              <Photo photo={p.photo} lang={lang} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" ratio="aspect-square" />
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl">{t(p.name, lang)}</h2>
                <p className="mt-1 text-muted">{t(p.description, lang)}</p>
                <p className="mt-3 font-display text-xl text-valley tabular-nums">{formatBaht(p.price, lang)}</p>
                <ul className="mt-3 flex flex-wrap gap-2 text-sm">
                  <li className={`rounded-full px-3 py-0.5 ${stockClass[p.stock]}`}>{dict.shop.stock[p.stock]}</li>
                  <li className="rounded-full border border-line px-3 py-0.5">{fulfilment[p.fulfilment]}</li>
                </ul>
                <a href={enquiryHref(t(p.name, lang))} className="btn-secondary mt-auto min-h-11 self-start">
                  {dict.shop.enquireItem}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
