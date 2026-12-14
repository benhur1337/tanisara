"use server"

import { count, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  emptyFormDocument,
  formsTable,
  formSubmissionsTable,
  normalizeFormDocument,
  type FormDocument,
  type FormSubmissionData,
} from "papacms-core";
import { notifySubmission } from "@/lib/mail";
import { verifySession } from "@/lib/session";
import { db } from "@/db";

export async function getAllForms() {
  return db
    .select({
      id: formsTable.id,
      name: formsTable.name,
      updatedAt: formsTable.updatedAt,
      submissionCount: count(formSubmissionsTable.id),
    })
    .from(formsTable)
    .leftJoin(formSubmissionsTable, eq(formSubmissionsTable.formId, formsTable.id))
    .groupBy(formsTable.id)
    .orderBy(desc(formsTable.updatedAt));
}

export async function getFormSubmissions(
  formId: number,
): Promise<
  | { success: true; submissions: { id: number; data: FormSubmissionData; createdAt: Date }[] }
  | { success: false; error: string }
> {
  if (!(await verifySession())) {
    return { success: false, error: "Unauthorized. Please log in again." };
  }

  const submissions = await db
    .select({
      id: formSubmissionsTable.id,
      data: formSubmissionsTable.data,
      createdAt: formSubmissionsTable.createdAt,
    })
    .from(formSubmissionsTable)
    .where(eq(formSubmissionsTable.formId, formId))
    .orderBy(desc(formSubmissionsTable.createdAt));

  return { success: true, submissions };
}

export async function getFormById(id: number) {
  const [form] = await db
    .select()
    .from(formsTable)
    .where(eq(formsTable.id, id))
    .limit(1);

  if (!form) {
    return null;
  }

  return {
    ...form,
    content: normalizeFormDocument(form.content),
  };
}

export async function createForm(
  name: string,
): Promise<{ success: true; id: number } | { success: false; error: string }> {
  if (!(await verifySession())) {
    return { success: false, error: "Unauthorized. Please log in again." };
  }

  const trimmedName = name.trim();

  if (!trimmedName) {
    return { success: false, error: "Name is required." };
  }

  const [form] = await db
    .insert(formsTable)
    .values({ name: trimmedName, content: emptyFormDocument })
    .returning({ id: formsTable.id });

  revalidatePath("/admin/dashboard");

  return { success: true, id: form.id };
}

export async function saveForm(id: number, name: string, content: FormDocument) {
  if (!(await verifySession())) {
    throw new Error("Unauthorized");
  }

  await db
    .update(formsTable)
    .set({
      name: name.trim() || "Untitled form",
      content: normalizeFormDocument(content),
      updatedAt: new Date(),
    })
    .where(eq(formsTable.id, id));

  revalidatePath("/admin/dashboard");
}

// Visitors may be reading either language, so validation messages carry both.
const messages = {
  gone: "แบบฟอร์มนี้ไม่มีแล้ว / This form no longer exists.",
  checked: (key: string) => `กรุณาเลือก "${key}" / "${key}" must be checked.`,
  required: (key: string) => `กรุณากรอก "${key}" / "${key}" is required.`,
  email: (key: string) => `"${key}" ต้องเป็นอีเมลที่ถูกต้อง / "${key}" must be a valid email address.`,
  tooLong: (key: string) => `"${key}" ยาวเกินไป / "${key}" is too long.`,
};

const MAX_FIELD_LENGTH = 2000;

export async function submitForm(
  formId: number,
  values: FormSubmissionData,
): Promise<{ success: true } | { success: false; error: string }> {
  const form = await getFormById(formId);

  if (!form) {
    return { success: false, error: messages.gone };
  }

  const data: FormSubmissionData = {};

  for (const field of form.content.fields) {
    const raw = values[field.id];
    const key = field.props.label.trim() || field.id;

    if (field.type === "checkbox") {
      const checked = raw === true;

      if (field.props.required && !checked) {
        return { success: false, error: messages.checked(key) };
      }

      data[key] = checked;
      continue;
    }

    const text = typeof raw === "string" ? raw.trim() : "";

    if (field.props.required && !text) {
      return { success: false, error: messages.required(key) };
    }

    if (text.length > MAX_FIELD_LENGTH) {
      return { success: false, error: messages.tooLong(key) };
    }

    if (field.type === "email" && text && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      return { success: false, error: messages.email(key) };
    }

    if (field.type === "select" && text && !field.props.options.includes(text)) {
      return { success: false, error: messages.required(key) };
    }

    data[key] = text;
  }

  // The database row is the record of the request (dashboard -> Forms ->
  // submissions). The email is the owner's notification on top of it, so a
  // mail outage never loses a booking.
  await db.insert(formSubmissionsTable).values({ formId, data });
  await notifySubmission(form.name, data);

  return { success: true };
}
