import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/PageIntro";
import { Prose } from "@/components/Prose";
import { getPolicy } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatDate, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/booking-policy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const policy = await getPolicy("booking-policy");
  return { title: t(policy.title, lang), alternates: alternates(lang, "/booking-policy") };
}

export default async function PolicyPage({ params }: PageProps<"/[lang]/booking-policy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const policy = await getPolicy("booking-policy");
  return (
    <>
      <PageIntro title={t(policy.title, lang)}>
        <p className="text-base">
          {dict.common.updated} <time dateTime={policy.updated}>{formatDate(policy.updated, lang)}</time>
        </p>
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Prose text={t(policy.body, lang)} />
      </div>
    </>
  );
}
