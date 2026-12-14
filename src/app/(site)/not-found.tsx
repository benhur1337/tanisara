import Link from "next/link";
import { headers } from "next/headers";
import { localeFromPath, ui } from "@/lib/i18n";

export default async function NotFound() {
  const lang = localeFromPath((await headers()).get("x-pathname") ?? "/");
  const text = ui[lang];

  return (
    <section className="mx-auto flex w-full max-w-[1170px] flex-col items-start gap-4 px-5 pt-20 pb-24">
      <p className="text-[12px] text-ink-mid">404</p>
      <h1 className="font-display text-[37.44px] leading-tight text-ink-deep">{text.notFoundTitle}</h1>
      <p className="max-w-[60ch] text-ink">{text.notFoundText}</p>
      <Link className="btn-ink mt-4 min-h-12" href={`/${lang}`}>
        {text.backHome}
      </Link>
    </section>
  );
}
