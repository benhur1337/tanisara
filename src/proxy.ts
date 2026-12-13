import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/lib/i18n";

/**
 * Sends any path without a language prefix to the Thai version (Thai is the
 * primary language), e.g. /stay -> /th/stay. English lives under /en.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, the API, the CMS, and any file with an extension (images, robots.txt...).
  matcher: ["/((?!_next|api|admin|.*\\..*).*)"],
};
