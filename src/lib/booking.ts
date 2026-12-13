/**
 * Booking request validation, shared by the booking form (client) and the
 * /api/booking route handler (server).
 */

export type BookingItem = "camping" | "homestay" | `trip:${string}`;

export type BookingInput = {
  item: string;
  arrival?: string;
  departure?: string;
  guests?: string | number;
  pitches?: string | number;
  date?: string;
  groupSize?: string | number;
  name?: string;
  contact?: string;
  notes?: string;
  lang?: string;
  /** Honeypot: real visitors never fill this in. */
  website?: string;
};

export type BookingErrorCode =
  | "required"
  | "invalidDate"
  | "past"
  | "departureBeforeArrival"
  | "number"
  | "tooManyPitches"
  | "tooLong"
  | "item";

export type BookingField =
  | "item"
  | "arrival"
  | "departure"
  | "guests"
  | "pitches"
  | "date"
  | "groupSize"
  | "name"
  | "contact"
  | "notes";

export type FieldErrors = Partial<Record<BookingField, BookingErrorCode>>;

export type ValidBooking =
  | {
      kind: "stay";
      item: "camping" | "homestay";
      arrival: string;
      departure: string;
      guests: number;
      pitches: number | null;
      name: string;
      contact: string;
      notes: string;
      lang: "th" | "en";
    }
  | {
      kind: "trip";
      item: `trip:${string}`;
      tripSlug: string;
      date: string;
      groupSize: number;
      belowMinimum: boolean;
      name: string;
      contact: string;
      notes: string;
      lang: "th" | "en";
    };

export type ValidationContext = {
  tripSlugs: string[];
  maxPitches: number;
  minGroup: (slug: string) => number;
  /** Today's date in Thailand, YYYY-MM-DD. */
  today: string;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(v: string): boolean {
  if (!ISO_DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function positiveInt(v: unknown): number | null {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim());
  return Number.isInteger(n) && n >= 1 && n <= 999 ? n : null;
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** Today's date in the Asia/Bangkok time zone, as YYYY-MM-DD. */
export function bangkokToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(now);
}

export function validateBooking(
  input: BookingInput,
  ctx: ValidationContext,
): { ok: true; data: ValidBooking } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const item = text(input.item);
  const name = text(input.name);
  const contact = text(input.contact);
  const notes = text(input.notes);
  const lang = input.lang === "en" ? "en" : "th";

  if (!name) errors.name = "required";
  else if (name.length > 120) errors.name = "tooLong";
  if (!contact) errors.contact = "required";
  else if (contact.length > 200) errors.contact = "tooLong";
  if (notes.length > 2000) errors.notes = "tooLong";

  const checkDate = (field: "arrival" | "departure" | "date", v: string) => {
    if (!v) errors[field] = "required";
    else if (!isValidDate(v)) errors[field] = "invalidDate";
    else if (v < ctx.today) errors[field] = "past";
  };

  if (item === "camping" || item === "homestay") {
    const arrival = text(input.arrival);
    const departure = text(input.departure);
    checkDate("arrival", arrival);
    checkDate("departure", departure);
    if (!errors.arrival && !errors.departure && departure <= arrival) {
      errors.departure = "departureBeforeArrival";
    }
    const guests = positiveInt(input.guests);
    if (guests === null) errors.guests = "number";
    let pitches: number | null = null;
    if (item === "camping") {
      pitches = positiveInt(input.pitches);
      if (pitches === null) errors.pitches = "number";
      else if (pitches > ctx.maxPitches) errors.pitches = "tooManyPitches";
    }
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    return {
      ok: true,
      data: { kind: "stay", item, arrival, departure, guests: guests!, pitches, name, contact, notes, lang },
    };
  }

  if (item.startsWith("trip:") && ctx.tripSlugs.includes(item.slice(5))) {
    const tripSlug = item.slice(5);
    const date = text(input.date);
    checkDate("date", date);
    const groupSize = positiveInt(input.groupSize);
    if (groupSize === null) errors.groupSize = "number";
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    return {
      ok: true,
      data: {
        kind: "trip",
        item: item as `trip:${string}`,
        tripSlug,
        date,
        groupSize: groupSize!,
        belowMinimum: groupSize! < ctx.minGroup(tripSlug),
        name,
        contact,
        notes,
        lang,
      },
    };
  }

  errors.item = "item";
  return { ok: false, errors };
}
