"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { NavLink } from "papacms-core";
import { alternatePath, otherLocale, ui, type Locale } from "@/lib/i18n";

// The link to the booking page is the one action in the header: it renders as
// the brown button rather than as a menu item.
function isBookLink(link: NavLink) {
  return /\/book\/?$/.test(link.href);
}

export function SiteHeader({
  lang,
  links,
  logoUrl = null,
}: {
  lang: Locale;
  // undefined = no navbar document seeded yet; [] = seeded with no buttons.
  links?: NavLink[];
  logoUrl?: string | null;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const text = ui[lang];
  const home = `/${lang}`;
  const navLinks = links ?? [{ href: home, label: text.home }];
  const menuLinks = navLinks.filter((link) => !isBookLink(link));
  const bookLink = navLinks.find(isBookLink);
  const other = otherLocale(lang);

  // Close the menu when navigation happens outside a link click (back/forward).
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === home ? pathname === home : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline-soft bg-canvas">
      <div className="mx-auto flex h-14 w-full max-w-[1210px] items-center justify-between gap-6 px-5">
        <Link
          aria-label={`${text.siteName} – ${text.home}`}
          className="flex shrink-0 items-center gap-3"
          href={home}
          onClick={() => setMenuOpen(false)}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote UploadThing URL
            <img alt="" className="h-8 w-8 object-contain" src={logoUrl} />
          ) : null}
          <span className="wordmark">{text.siteName}</span>
          <span className="hidden text-[12px] text-ink-mid xl:inline">{text.place}</span>
        </Link>

        <nav aria-label={text.menu} className="hidden items-center gap-6 lg:flex">
          {menuLinks.map((link) => (
            <Link
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`text-[14.4px] font-bold transition-colors hover:text-ink-deep ${
                isActive(link.href)
                  ? "text-ink-deep underline decoration-olive decoration-[3px] underline-offset-[17px]"
                  : "text-ink"
              }`}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            aria-label={text.switchLabel}
            className="chip"
            href={alternatePath(pathname, other)}
            hrefLang={other}
            lang={other}
          >
            {text.switchTo}
          </Link>
          {bookLink ? (
            <Link className="btn-ink hidden sm:inline-flex" href={bookLink.href}>
              {bookLink.label}
            </Link>
          ) : null}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? text.closeMenu : text.menu}
            className="-mr-2 p-2 text-ink-deep lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="absolute inset-x-0 top-full flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto border-t border-hairline-soft bg-canvas px-5 pt-4 pb-8 lg:hidden">
          <nav aria-label={text.menu} className="flex flex-col">
            {menuLinks.map((link) => (
              <Link
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`border-b border-hairline-soft py-4 text-[18px] font-bold ${
                  isActive(link.href) ? "text-brown" : "text-ink-deep"
                }`}
                href={link.href}
                key={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {bookLink ? (
            <Link
              className="btn-ink mt-8 min-h-12 self-start"
              href={bookLink.href}
              onClick={() => setMenuOpen(false)}
            >
              {bookLink.label}
            </Link>
          ) : null}
          <p className="mt-auto pt-12 text-[12px] text-ink-mid">{text.place}</p>
        </div>
      ) : null}
    </header>
  );
}
