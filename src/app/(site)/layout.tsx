import { headers } from "next/headers";
import { extractNavLinks } from "papacms-core";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPageContent } from "@/lib/actions";
import { footerSlug, localeFromPath, navbarSlug, ui } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings-actions";

// Pages and chrome are live CMS data: resolve them per request instead of
// needing the production database during `next build`.
export const dynamic = "force-dynamic";

// Public site chrome. Nav links come from the /__navbar document of the
// page's language, the footer is the /__footer document rendered as blocks,
// and the logo is the dashboard's Branding setting.
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = localeFromPath((await headers()).get("x-pathname") ?? "/");
  const [navbar, footer, settings] = await Promise.all([
    getPageContent(navbarSlug(lang)),
    getPageContent(footerSlug(lang)),
    getSiteSettings(),
  ]);

  return (
    <>
      <a
        className="sr-only z-[60] bg-ink-deep px-4 py-2 text-on-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        href="#main"
      >
        {ui[lang].skip}
      </a>
      <SiteHeader
        lang={lang}
        links={navbar ? extractNavLinks(navbar.content) : undefined}
        logoUrl={settings?.brandLogoUrl ?? null}
      />
      <main className="cms-canvas flex-1 bg-canvas" id="main" lang={lang}>
        {children}
      </main>
      <SiteFooter document={footer?.content ?? null} lang={lang} />
    </>
  );
}
