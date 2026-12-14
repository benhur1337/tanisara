import { PageRenderer, type PageDocument } from "papacms-core";
import { ui, type Locale } from "@/lib/i18n";

export function SiteFooter({
  document = null,
  lang,
}: {
  // The /__footer (or /__footer-en) document, seeded by an agent (see
  // SKILLS.md). The shell (rule, width) stays here; the document provides
  // everything inside it. Falls back to a single line until it is seeded.
  document?: PageDocument | null;
  lang: Locale;
}) {
  return (
    // MUJI and Aesop both refuse the dark footer: paper, with one hairline.
    <footer className="site-footer cms-canvas border-t border-hairline bg-canvas" lang={lang}>
      <div className="mx-auto w-full max-w-[1210px] px-5">
        {document ? (
          <PageRenderer document={document} />
        ) : (
          <p className="py-10 text-[12px] text-ink-mid">
            © {new Date().getFullYear()} {ui[lang].siteName}
          </p>
        )}
      </div>
    </footer>
  );
}
