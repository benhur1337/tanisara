import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRoute } from "papacms-auth";
import { defaultLocale } from "@/lib/i18n";

export async function proxy(request: NextRequest) {
  // Optimistic auth check for /admin; each admin page re-verifies the session.
  const redirectResponse = await guardAdminRoute(request, {
    sessionSecret: process.env.SESSION_SECRET!,
  });

  if (redirectResponse) {
    return redirectResponse;
  }

  // Thai is the primary language: the bare domain opens the Thai home page.
  if (request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${defaultLocale}`;
    return NextResponse.redirect(url);
  }

  // The layouts read the path to pick the page language and its chrome.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Everything except Next internals, the API, and files with an extension.
  matcher: ["/((?!_next/static|_next/image|api|.*\\..*).*)"],
};
