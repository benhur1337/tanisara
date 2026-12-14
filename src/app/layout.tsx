import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
import { headers } from "next/headers";
import { localeFromPath, ui } from "@/lib/i18n";
import { siteNoindex, siteUrl } from "@/lib/site-url";
import "./globals.css";

// Latin text uses the system Helvetica/Arial (MUJI: one neutral grotesque,
// no brand face). Thai has no glyphs there, so a matching loopless Thai sans
// fills in, and a looped Thai serif carries the single display moment.
const thaiSans = Noto_Sans_Thai({
  variable: "--font-thai-sans",
  subsets: ["thai"],
  weight: ["400", "700"],
  display: "swap",
});

const thaiSerif = Noto_Serif_Thai({
  variable: "--font-thai-serif",
  subsets: ["thai", "latin"],
  weight: ["400"],
  display: "swap",
});

async function currentLocale() {
  return localeFromPath((await headers()).get("x-pathname") ?? "/");
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await currentLocale();
  const name = ui[lang].siteName;

  return {
    metadataBase: new URL(siteUrl()),
    title: { default: name, template: `%s – ${name}` },
    description: ui[lang].tagline,
    robots: siteNoindex() ? { index: false, follow: false } : undefined,
    openGraph: { siteName: name, locale: lang === "th" ? "th_TH" : "en_GB", type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#fffef2",
};

// Site chrome (header/footer) lives in app/(site)/layout.tsx, so the admin
// stays chrome-free without any pathname check here.
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await currentLocale();

  return (
    <html lang={lang} className={`${thaiSans.variable} ${thaiSerif.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
