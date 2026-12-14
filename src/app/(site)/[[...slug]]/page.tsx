import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageRenderer, type PageDocument, type PageNode } from "papacms-core";
import { getPageContent } from "@/lib/actions";
import { getFormById, submitForm } from "@/lib/form-actions";
import { alternatePath, defaultLocale, hasLocale, isReservedSlug, locales } from "@/lib/i18n";

// Every public page is a database row, not a route file: this catch-all
// resolves any slug against the `pages` table. A page created in the
// dashboard with slug /th/pricing works immediately. Routes under
// app/admin/* always take precedence over this.

type Props = { params: Promise<{ slug?: string[] }> };

function pathnameFrom(slug: string[] | undefined): string {
  return "/" + (slug?.map(decodeURIComponent).join("/") ?? "");
}

async function findPage(pathname: string) {
  // Chrome documents (/__navbar, /__footer-en, ...) are never pages.
  return isReservedSlug(pathname) ? null : getPageContent(pathname);
}

/** The first paragraph of a document, for the meta description. */
function firstParagraph(document: PageDocument): string | undefined {
  const visit = (node: PageNode): string | undefined => {
    if (node.type === "paragraph" && node.props.text.trim().length > 40) return node.props.text;
    if ("children" in node) {
      for (const child of node.children) {
        const found = visit(child);
        if (found) return found;
      }
    }
    return undefined;
  };
  const text = visit(document.root)?.replace(/\s+/g, " ").trim();
  return text && text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pathname = pathnameFrom(slug);
  const page = await findPage(pathname);

  if (!page) return {};

  const first = pathname.split("/")[1] ?? "";
  const languages: Record<string, string> = {};
  if (hasLocale(first)) {
    for (const lang of locales) {
      const path = alternatePath(pathname, lang);
      if (lang === first || (await getPageContent(path))) languages[lang] = path;
    }
  }

  return {
    title: page.title,
    description: firstParagraph(page.content),
    alternates: { canonical: pathname, languages },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const pathname = pathnameFrom(slug);
  const page = await findPage(pathname);

  if (!page) {
    // Old or shared links without a language (/stay) open the Thai page.
    const first = pathname.split("/")[1] ?? "";
    if (!hasLocale(first) && !isReservedSlug(pathname)) {
      const localized = `/${defaultLocale}${pathname}`;
      if (await getPageContent(localized)) redirect(localized);
    }

    notFound();
  }

  return <PageRenderer document={page.content} loadForm={getFormById} onFormSubmit={submitForm} />;
}
