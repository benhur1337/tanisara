"use server"

import { eq, notLike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  normalizePageDocument,
  pagesTable,
  welcomePageDocument,
  type PageDocument,
} from "papacms-core";
import { isReservedSlug } from "@/lib/i18n";
import { normalizeSlug } from "@/lib/slug";
import { verifySession } from "@/lib/session";
import { db } from "@/db";

export async function getPageContent(slug: string) {
  const [page] = await db
    .select()
    .from(pagesTable)
    .where(eq(pagesTable.slug, slug))
    .limit(1);

  if (!page) {
    return null;
  }

  return {
    ...page,
    content: normalizePageDocument(page.content),
  };
}

export async function savePageContent(slug: string, content: PageDocument) {
  if (!(await verifySession())) {
    throw new Error("Unauthorized");
  }

  const normalizedContent = normalizePageDocument(content);
  const [page] = await db
    .select({ id: pagesTable.id })
    .from(pagesTable)
    .where(eq(pagesTable.slug, slug))
    .limit(1);

  if (page) {
    await db
      .update(pagesTable)
      .set({
        content: normalizedContent,
        updatedAt: new Date(),
      })
      .where(eq(pagesTable.id, page.id));
  } else {
    await db.insert(pagesTable).values({
      title: slug === "/" ? "Home" : slug,
      slug,
      content: normalizedContent,
    });
  }

  if (isReservedSlug(slug)) {
    // Navbar/footer render in the site layout, so every public page changes
    revalidatePath("/", "layout");
  } else {
    revalidatePath(slug);
  }

  revalidatePath("/admin/dashboard");
}

export async function getAllPages() {
  return db
    .select({
      id: pagesTable.id,
      title: pagesTable.title,
      slug: pagesTable.slug,
      updatedAt: pagesTable.updatedAt,
    })
    .from(pagesTable)
    // Chrome documents (/__navbar, /__footer-en, ...) are agent-managed.
    .where(notLike(pagesTable.slug, "/\\_\\_%"))
    .orderBy(pagesTable.slug);
}

export async function createPage(
  title: string,
  slug: string,
): Promise<{ success: true; slug: string } | { success: false; error: string }> {
  if (!(await verifySession())) {
    return { success: false, error: "Unauthorized. Please log in again." };
  }

  const trimmedTitle = title.trim();
  const normalizedSlug = normalizeSlug(slug);

  if (!trimmedTitle) {
    return { success: false, error: "Title is required." };
  }

  try {
    await db.insert(pagesTable).values({
      title: trimmedTitle,
      slug: normalizedSlug,
      content: welcomePageDocument,
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: `A page with slug "${normalizedSlug}" already exists.` };
    }

    throw error;
  }

  revalidatePath("/admin/dashboard");

  return { success: true, slug: normalizedSlug };
}

export async function updatePageSlug(
  id: number,
  slug: string,
): Promise<{ success: true; slug: string } | { success: false; error: string }> {
  if (!(await verifySession())) {
    return { success: false, error: "Unauthorized. Please log in again." };
  }

  const normalizedSlug = normalizeSlug(slug);

  const [page] = await db
    .select({ slug: pagesTable.slug })
    .from(pagesTable)
    .where(eq(pagesTable.id, id))
    .limit(1);

  if (!page) {
    return { success: false, error: "Page not found." };
  }

  if (normalizedSlug === page.slug) {
    return { success: true, slug: normalizedSlug };
  }

  try {
    await db
      .update(pagesTable)
      .set({ slug: normalizedSlug, updatedAt: new Date() })
      .where(eq(pagesTable.id, id));
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: `A page with slug "${normalizedSlug}" already exists.` };
    }

    throw error;
  }

  revalidatePath(page.slug);
  revalidatePath(normalizedSlug);
  revalidatePath("/admin/dashboard");

  return { success: true, slug: normalizedSlug };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "23505";
}
