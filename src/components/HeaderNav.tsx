"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { otherLocale, type Locale } from "@/lib/i18n";

type Item = { href: string; label: string };

export function HeaderNav({
  lang,
  items,
  book,
  labels,
}: {
  lang: Locale;
  items: Item[];
  book: Item;
  labels: { menu: string; close: string; switchTo: string; switchToLabel: string };
}) {
  const pathname = usePathname() ?? `/${lang}`;
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Close the menu after navigating to another page.
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const other = otherLocale(lang);
  const otherPath = pathname.replace(new RegExp(`^/${lang}(?=/|$)`), `/${other}`);
  const isActive = (h: string) => pathname === h || pathname.startsWith(`${h}/`);

  const switcher = (
    <a
      href={otherPath}
      hrefLang={other}
      lang={other}
      aria-label={labels.switchToLabel}
      // Keep the query string (e.g. a preselected booking) when switching language.
      onClick={(e) => {
        e.currentTarget.href = otherPath + window.location.search + window.location.hash;
      }}
      className="inline-flex min-h-11 items-center rounded-full border border-line px-3.5 text-sm font-medium text-valley no-underline hover:border-valley"
    >
      {labels.switchTo}
    </a>
  );

  return (
    <>
      <nav aria-label={labels.menu} className="hidden lg:block">
        <ul className="flex items-center gap-1">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="rounded-full px-3 py-2 text-[0.95rem] text-ink no-underline hover:bg-valley-soft aria-[current=page]:bg-valley-soft aria-[current=page]:font-medium aria-[current=page]:text-valley"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="hidden lg:block">{switcher}</div>
      <Link href={book.href} className="btn-primary min-h-11 px-5">
        {book.label}
      </Link>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-medium text-valley lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => {
          setOpenedAt(pathname);
          setOpen((v) => !v);
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="stroke-current">
          {open ? (
            <path d="M3 3l12 12M15 3L3 15" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M2 4.5h14M2 9h14M2 13.5h14" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
        {open ? labels.close : labels.menu}
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-paper shadow-[0_12px_24px_-16px_rgb(23_38_29/0.35)] lg:hidden"
      >
        <nav aria-label={labels.menu} className="mx-auto max-w-6xl px-5 py-3 sm:px-8">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex min-h-12 items-center font-display text-lg text-valley no-underline aria-[current=page]:text-peacock"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="pt-3 pb-2">{switcher}</div>
        </nav>
      </div>
    </>
  );
}
