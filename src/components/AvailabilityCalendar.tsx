"use client";

import { useState } from "react";
import { getDictionary } from "@/lib/dictionary";
import { t, type Locale } from "@/lib/i18n";
import type { AvailabilityEntry, AvailabilityStatus } from "@/lib/types";
import { useToday } from "./useToday";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

const cellStyle: Record<AvailabilityStatus, string> = {
  requestable: "bg-white border-line text-ink",
  limited: "bg-straw-soft border-straw text-ink",
  unavailable: "bg-laterite-soft border-laterite/50 text-laterite",
};

/**
 * Month calendar of owner-maintained availability. Status is always shown in text
 * as well as colour, and every limited or unavailable date is also listed below.
 */
export function AvailabilityCalendar({
  lang,
  title,
  entries,
  updated,
  selected,
  onSelect,
}: {
  lang: Locale;
  title: string;
  entries: AvailabilityEntry[];
  updated: string;
  selected: string[];
  onSelect: (date: string) => void;
}) {
  const dict = getDictionary(lang).book;
  const today = useToday();
  const [offset, setOffset] = useState(0);

  if (!today) {
    return <div className="min-h-80 rounded-2xl bg-paper" aria-hidden="true" />;
  }

  const [ty, tm] = today.split("-").map(Number);
  const first = new Date(Date.UTC(ty, tm - 1 + offset, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7; // Monday first
  const byDate = new Map(entries.map((e) => [e.date, e]));
  const locale = lang === "th" ? "th-TH" : "en-GB";
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))),
  );
  const longDate = (d: string) =>
    new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const date = iso(year, month, i + 1);
    const entry = byDate.get(date);
    const status: AvailabilityStatus = entry?.status ?? "requestable";
    return { day: i + 1, date, entry, status, past: date < today };
  });
  const notable = days.filter((d) => d.entry && !d.past);

  return (
    <section aria-label={title} className="rounded-2xl bg-paper p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg">{title}</h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setOffset((o) => Math.max(0, o - 1))}
            disabled={offset === 0}
            aria-label={dict.prevMonth}
            className="grid size-11 place-items-center rounded-full border border-line text-valley disabled:opacity-35"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current">
              <path d="M10 3L5 8l5 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setOffset((o) => Math.min(11, o + 1))}
            disabled={offset === 11}
            aria-label={dict.nextMonth}
            className="grid size-11 place-items-center rounded-full border border-line text-valley disabled:opacity-35"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current">
              <path d="M6 3l5 5-5 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      <p className="mt-1 font-display text-valley" aria-live="polite">
        {monthLabel}
      </p>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">
        {weekdays.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: leading }, (_, i) => (
          <li key={`pad-${i}`} aria-hidden="true" />
        ))}
        {days.map((d) => {
          const isSelected = selected.includes(d.date);
          const label = `${longDate(d.date)}: ${dict.legend[d.status]}${d.entry?.note ? `, ${t(d.entry.note, lang)}` : ""}`;
          const disabled = d.past || d.status === "unavailable";
          return (
            <li key={d.date}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect(d.date)}
                aria-label={label}
                aria-pressed={isSelected}
                className={`flex h-14 w-full flex-col items-center justify-center rounded-lg border text-sm leading-tight tabular-nums ${
                  d.past ? "border-transparent text-muted/50" : cellStyle[d.status]
                } ${isSelected ? "outline-3 outline-offset-1 outline-peacock" : ""} ${disabled ? "cursor-not-allowed" : "hover:border-peacock"}`}
              >
                <span className="font-medium">{d.day}</span>
                {!d.past && <span className="text-[0.65rem]">{dict.short[d.status]}</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {(["requestable", "limited", "unavailable"] as const).map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className={`inline-block size-3.5 rounded border ${cellStyle[s]}`} aria-hidden="true" />
            {dict.legend[s]} ({dict.short[s]})
          </li>
        ))}
      </ul>

      <h4 className="mt-4 text-base">{dict.notableDates}</h4>
      {notable.length ? (
        <ul className="mt-1 space-y-0.5 text-sm">
          {notable.map((d) => (
            <li key={d.date}>
              <span className="font-medium">{longDate(d.date)}</span>: {dict.legend[d.status]}
              {d.entry?.note && `, ${t(d.entry.note, lang)}`}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-muted">{dict.noNotableDates}</p>
      )}
      <p className="mt-3 text-xs text-muted">
        {dict.availabilityNote} {dict.updated}{" "}
        <time dateTime={updated}>
          {new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
            new Date(`${updated}T00:00:00Z`),
          )}
        </time>
      </p>
    </section>
  );
}
