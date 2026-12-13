import type { Metadata, Viewport } from "next";
import { Anuphan, Mitr } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSettings } from "@/lib/content";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale, locales, t } from "@/lib/i18n";
import "../globals.css";

const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai", "latin"],
  display: "swap",
});

const mitr = Mitr({
  variable: "--font-mitr",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#1f3b2d",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const settings = await getSettings();
  const name = t(settings.siteName, lang);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: `${name} – ${t(settings.location, lang)}`, template: `%s – ${name}` },
    description: t(settings.tagline, lang),
    robots: settings.noindex ? { index: false, follow: false } : undefined,
    openGraph: { siteName: name, locale: lang === "th" ? "th_TH" : "en_GB", type: "website" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSettings();

  return (
    <html lang={lang} className={`${anuphan.variable} ${mitr.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-peacock px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {dict.skipToContent}
        </a>
        {settings.draftBanner && (
          <p className="bg-straw-soft px-4 py-1.5 text-center text-sm text-ink">{dict.draftBanner}</p>
        )}
        <SiteHeader lang={lang} settings={settings} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter lang={lang} settings={settings} />
      </body>
    </html>
  );
}
