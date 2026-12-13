"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { validateBooking, type BookingField, type FieldErrors } from "@/lib/booking";
import { getDictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import type { Availability } from "@/lib/types";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { useToday } from "./useToday";

export type BookingOption = {
  value: string;
  label: string;
  kind: "stay" | "trip";
  maxPitches?: number;
  minGroup?: number;
};

type Values = {
  item: string;
  arrival: string;
  departure: string;
  guests: string;
  pitches: string;
  date: string;
  groupSize: string;
  name: string;
  contact: string;
  notes: string;
  website: string;
};

const empty = (item: string): Values => ({
  item,
  arrival: "",
  departure: "",
  guests: "2",
  pitches: "1",
  date: "",
  groupSize: "4",
  name: "",
  contact: "",
  notes: "",
  website: "",
});

type Status = { state: "idle" } | { state: "sending" } | { state: "sent" } | { state: "error"; message: "fields" | "generic" };

export function BookingForm({
  lang,
  options,
  initialItem,
  availability,
  phone,
}: {
  lang: Locale;
  options: BookingOption[];
  initialItem: string;
  availability: Availability | null;
  phone: { display: string; intl: string };
}) {
  const dict = getDictionary(lang).book;
  const today = useToday();
  const valid = options.some((o) => o.value === initialItem) ? initialItem : "";
  const [values, setValues] = useState<Values>(() => empty(valid));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const option = options.find((o) => o.value === values.item);
  const isStay = option?.kind === "stay";
  const isTrip = option?.kind === "trip";
  const minGroup = option?.minGroup ?? 4;
  const set = (field: keyof Values) => (value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field as BookingField]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const errorText = (field: BookingField): string | undefined => {
    const code = errors[field];
    if (!code) return undefined;
    if (code === "tooManyPitches") return dict.errors.tooManyPitches(option?.maxPitches ?? 6);
    return dict.errors[code];
  };

  function selectFromCalendar(date: string) {
    if (isTrip) return set("date")(date);
    setValues((v) => {
      if (!v.arrival || v.departure || date <= v.arrival) return { ...v, arrival: date, departure: "" };
      return { ...v, departure: date };
    });
    setErrors((e) => ({ ...e, arrival: undefined, departure: undefined }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload = { ...values, lang };
    const check = validateBooking(payload, {
      tripSlugs: options.filter((o) => o.kind === "trip").map((o) => o.value.slice(5)),
      maxPitches: options.find((o) => o.value === "camping")?.maxPitches ?? 6,
      minGroup: () => minGroup,
      today,
    });
    if (!check.ok) {
      setErrors(check.errors);
      setStatus({ state: "error", message: "fields" });
      requestAnimationFrame(() => {
        const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
        firstInvalid?.focus();
      });
      return;
    }

    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; fields?: FieldErrors };
      if (res.ok && body.ok) {
        setStatus({ state: "sent" });
        requestAnimationFrame(() => resultRef.current?.focus());
        return;
      }
      if (body.fields) {
        setErrors(body.fields);
        setStatus({ state: "error", message: "fields" });
        return;
      }
      setStatus({ state: "error", message: "generic" });
    } catch {
      setStatus({ state: "error", message: "generic" });
    }
  }

  if (status.state === "sent") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-2xl border-2 border-peacock bg-paper p-6 sm:p-8">
        <h2 className="text-peacock">{dict.successTitle}</h2>
        <p className="measure mt-3 text-lg">{dict.successText}</p>
        <p className="measure mt-3 text-muted" lang={lang === "th" ? "en" : "th"}>
          {dict.successOther}
        </p>
        <button
          type="button"
          className="btn-secondary mt-6"
          onClick={() => {
            setValues(empty(values.item));
            setStatus({ state: "idle" });
          }}
        >
          {dict.another}
        </button>
      </div>
    );
  }

  const calendarEntries = availability ? (isTrip ? availability.trips : values.item === "homestay" ? availability.homestay : availability.camping) : [];
  const calendarTitle = isTrip ? dict.tripCalendar : dict.stayCalendar(option?.label ?? "");
  const selectedDates = isTrip ? [values.date] : [values.arrival, values.departure];

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-10">
      <Step n={1} title={dict.step1}>
        <fieldset aria-describedby={errors.item ? "item-error" : undefined}>
          <legend className="sr-only">{dict.step1}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {options.map((o) => (
              <label
                key={o.value}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-line bg-white px-4 py-2 has-[:checked]:border-peacock has-[:checked]:bg-peacock-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-peacock"
              >
                <input
                  type="radio"
                  name="item"
                  value={o.value}
                  checked={values.item === o.value}
                  onChange={() => set("item")(o.value)}
                  className="size-5 accent-peacock"
                  data-invalid={errors.item ? true : undefined}
                />
                <span className="font-medium">{o.label}</span>
              </label>
            ))}
          </div>
          {errorText("item") && <p id="item-error" className="field-error">{errorText("item")}</p>}
        </fieldset>
      </Step>

      {option && (
        <Step n={2} title={isStay ? dict.step2Stay : dict.step2Trip}>
          <div className={`grid gap-6 ${availability ? "lg:grid-cols-[1fr_1.1fr]" : ""}`}>
            <div className="space-y-5">
              {isStay && (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="arrival" label={dict.arrival} error={errorText("arrival")} required={dict.required}>
                      <input id="arrival" type="date" min={today || undefined} value={values.arrival} onChange={(e) => set("arrival")(e.target.value)} {...fieldProps("arrival", errors)} />
                    </Field>
                    <Field id="departure" label={dict.departure} error={errorText("departure")} required={dict.required}>
                      <input id="departure" type="date" min={values.arrival || today || undefined} value={values.departure} onChange={(e) => set("departure")(e.target.value)} {...fieldProps("departure", errors)} />
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="guests" label={dict.guests} error={errorText("guests")} required={dict.required}>
                      <input id="guests" type="number" inputMode="numeric" min={1} value={values.guests} onChange={(e) => set("guests")(e.target.value)} {...fieldProps("guests", errors)} />
                    </Field>
                    {values.item === "camping" && (
                      <Field id="pitches" label={dict.pitches} error={errorText("pitches")} hint={dict.pitchesHint(option.maxPitches ?? 6)} required={dict.required}>
                        <input id="pitches" type="number" inputMode="numeric" min={1} max={option.maxPitches} value={values.pitches} onChange={(e) => set("pitches")(e.target.value)} {...fieldProps("pitches", errors, "pitches-hint")} />
                      </Field>
                    )}
                  </div>
                </>
              )}
              {isTrip && (
                <>
                  <p className="measure rounded-xl bg-valley-soft px-4 py-3">{dict.minGroupNote(minGroup)}</p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="date" label={dict.preferredDate} error={errorText("date")} required={dict.required}>
                      <input id="date" type="date" min={today || undefined} value={values.date} onChange={(e) => set("date")(e.target.value)} {...fieldProps("date", errors)} />
                    </Field>
                    <Field id="groupSize" label={dict.groupSize} error={errorText("groupSize")} required={dict.required}>
                      <input id="groupSize" type="number" inputMode="numeric" min={1} value={values.groupSize} onChange={(e) => set("groupSize")(e.target.value)} {...fieldProps("groupSize", errors)} />
                    </Field>
                  </div>
                  {Number(values.groupSize) >= 1 && Number(values.groupSize) < minGroup && (
                    <p className="measure border-l-4 border-straw bg-straw-soft/60 px-4 py-2 text-sm" role="status">
                      {dict.smallGroupWarning(minGroup)}
                    </p>
                  )}
                </>
              )}
            </div>
            {availability && (
              <AvailabilityCalendar
                key={isTrip ? "trips" : values.item}
                lang={lang}
                title={calendarTitle}
                entries={calendarEntries}
                updated={availability.updated}
                selected={selectedDates.filter(Boolean)}
                onSelect={selectFromCalendar}
              />
            )}
          </div>
        </Step>
      )}

      {option && (
        <Step n={3} title={dict.step3}>
          <div className="grid max-w-2xl gap-5">
            <Field id="name" label={dict.name} error={errorText("name")} required={dict.required}>
              <input id="name" type="text" autoComplete="name" value={values.name} onChange={(e) => set("name")(e.target.value)} {...fieldProps("name", errors)} />
            </Field>
            <Field id="contact" label={dict.contact} error={errorText("contact")} hint={dict.contactHint} required={dict.required}>
              <input id="contact" type="text" autoComplete="tel" value={values.contact} onChange={(e) => set("contact")(e.target.value)} {...fieldProps("contact", errors, "contact-hint")} />
            </Field>
            <Field id="notes" label={dict.notes} error={errorText("notes")} hint={dict.notesHint}>
              <textarea id="notes" rows={4} value={values.notes} onChange={(e) => set("notes")(e.target.value)} {...fieldProps("notes", errors, "notes-hint")} />
            </Field>
            {/* Hidden from people; catches form-filling bots. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="website">Website</label>
              <input id="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website")(e.target.value)} />
            </div>
          </div>
        </Step>
      )}

      {option && (
        <div className="space-y-4 pl-0 sm:pl-14">
          {status.state === "error" && (
            <div role="alert" className="measure rounded-xl border-2 border-laterite bg-laterite-soft/60 px-4 py-3">
              <p className="font-display font-medium text-laterite">{dict.errorTitle}</p>
              {status.message === "fields" ? (
                <p>{dict.fixFields}</p>
              ) : (
                <p>
                  {dict.errorGeneric}{" "}
                  <a href={`tel:${phone.intl}`} className="link">
                    {phone.display}
                  </a>
                </p>
              )}
            </div>
          )}
          <button type="submit" className="btn-primary w-full sm:w-auto sm:px-10" disabled={status.state === "sending"}>
            {status.state === "sending" ? dict.sending : dict.send}
          </button>
          <p className="text-sm text-muted">
            {dict.policyNote}{" "}
            <Link href={`/${lang}/booking-policy`} className="link">
              {getDictionary(lang).nav.bookingPolicy}
            </Link>{" "}
            /{" "}
            <Link href={`/${lang}/privacy`} className="link">
              {getDictionary(lang).nav.privacy}
            </Link>
          </p>
        </div>
      )}
    </form>
  );
}

function fieldProps(field: BookingField, errors: FieldErrors, hintId?: string) {
  const describedBy = [errors[field] ? `${field}-error` : null, hintId].filter(Boolean).join(" ");
  return {
    name: field,
    className: "field-input",
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": describedBy || undefined,
  } as const;
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 sm:grid-cols-[2.5rem_1fr] sm:gap-4">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-full bg-valley font-display text-lg font-medium text-white"
      >
        {n}
      </span>
      <div>
        <h2 className="text-2xl">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="sr-only"> ({required})</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
