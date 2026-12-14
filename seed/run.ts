/**
 * Seeds tanisara's pages, chrome and booking forms into the database, in Thai
 * and English, from seed/content/*.json. Safe to re-run: pages are upserted
 * by slug and forms by name (keeping their ids, so submissions stay attached).
 *
 *   npm run seed
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { formsTable, normalizeFormDocument, normalizePageDocument, pagesTable, type PageNode } from "papacms-core";
import { db } from "../src/db";
import { locales } from "../src/lib/i18n";
import { loadContent } from "./content";
import { bookingForm, buildPages } from "./pages";

function countNodes(node: PageNode): number {
  return 1 + ("children" in node ? node.children.reduce((sum, child) => sum + countNodes(child), 0) : 0);
}

async function upsertForm(form: ReturnType<typeof bookingForm>): Promise<number> {
  const content = normalizeFormDocument(form.content);
  const [existing] = await db.select({ id: formsTable.id }).from(formsTable).where(eq(formsTable.name, form.name)).limit(1);

  if (existing) {
    await db.update(formsTable).set({ content, updatedAt: new Date() }).where(eq(formsTable.id, existing.id));
    return existing.id;
  }

  const [created] = await db.insert(formsTable).values({ name: form.name, content }).returning({ id: formsTable.id });
  return created.id;
}

async function main() {
  const content = loadContent();

  for (const lang of locales) {
    const formId = await upsertForm(bookingForm(content, lang));
    const pages = buildPages(content, lang, formId);

    for (const page of pages) {
      const normalized = normalizePageDocument(page.content);

      // normalizePageDocument never throws: a malformed document silently
      // becomes the welcome page. Compare node counts to catch that.
      if (countNodes(normalized.root) !== countNodes(page.content.root)) {
        throw new Error(`${page.slug}: document did not survive normalization`);
      }

      await db
        .insert(pagesTable)
        .values({ title: page.title, slug: page.slug, content: normalized })
        .onConflictDoUpdate({
          target: pagesTable.slug,
          set: { title: page.title, content: normalized, updatedAt: new Date() },
        });
    }

    console.log(`Seeded ${pages.length} ${lang} pages and booking form #${formId}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
