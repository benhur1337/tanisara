import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { href } from "@/components/links";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";
import { getSettings, getStories } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { formatDate, hasLocale, t } from "@/lib/i18n";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/explore">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.explore.title, description: dict.explore.intro, alternates: alternates(lang, "/explore") };
}

export default async function ExplorePage({ params }: PageProps<"/[lang]/explore">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [stories, settings] = await Promise.all([getStories(), getSettings()]);

  return (
    <>
      {/* This section carries the community's own identity, Lamphayaklang Country. */}
      <PageIntro title={t(settings.communityName, lang)}>
        <p>{dict.explore.intro}</p>
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ul className="divide-y divide-line border-y border-line">
          {stories.map((s) => (
            <li key={s.slug} className="relative grid gap-4 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <Photo photo={s.photo} lang={lang} sizes="(min-width: 640px) 14rem, 100vw" className="rounded-xl" ratio="aspect-[16/9] sm:aspect-[4/3]" />
              <div>
                <p className="text-sm text-muted">
                  <span className="font-medium text-valley">{dict.explore.kinds[s.kind]}</span>,{" "}
                  <time dateTime={s.date}>{formatDate(s.date, lang)}</time>
                </p>
                <h2 className="mt-1 text-2xl">
                  <Link href={href(lang, `/explore/${s.slug}`)} className="no-underline after:absolute after:inset-0 hover:text-peacock">
                    {t(s.title, lang)}
                  </Link>
                </h2>
                <p className="measure mt-2 text-muted">{t(s.excerpt, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <a href={settings.social.communityFacebook} rel="noopener" className="link">
            {dict.explore.followCommunity}
          </a>
        </p>
      </div>
    </>
  );
}
