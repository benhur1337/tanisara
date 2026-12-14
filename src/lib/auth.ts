"use server";

import { redirect } from "next/navigation";
import { verifyCredentials } from "papacms-auth";
import { createSession, deleteSession } from "@/lib/session";

export type LoginState = { error: string } | undefined;

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const username = formData.get("username");
  const password = formData.get("password");
  const expectedUsername = process.env.PAPACMS_USERNAME;
  const expectedPassword = process.env.PAPACMS_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return { error: "Admin credentials are not configured." };
  }

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !verifyCredentials(username, password, expectedUsername, expectedPassword)
  ) {
    return { error: "Invalid username or password." };
  }

  await createSession(username);
  redirect("/admin/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
