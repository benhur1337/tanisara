import { getStays, getTrips } from "@/lib/content";
import { bangkokToday, validateBooking, type BookingInput, type ValidBooking } from "@/lib/booking";
import { formatDate } from "@/lib/i18n";
import { sendBookingMail } from "@/lib/mail";
import type { Trip } from "@/lib/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function describe(b: ValidBooking, trips: Trip[]) {
  const d = (iso: string) => `${formatDate(iso, "th")} / ${formatDate(iso, "en")}`;
  const lines: [string, string][] = [];
  let what: string;
  if (b.kind === "stay") {
    what = b.item === "camping" ? "แคมป์ปิ้ง / Camping" : "โฮมสเตย์ / Homestay";
    lines.push(["รายการ / Booking", what]);
    lines.push(["เข้าพัก / Arrival", d(b.arrival)]);
    lines.push(["ออก / Departure", d(b.departure)]);
    lines.push(["ผู้เข้าพัก / Guests", String(b.guests)]);
    if (b.pitches !== null) lines.push(["ลานกางเต็นท์ / Pitches", String(b.pitches)]);
  } else {
    const trip = trips.find((t) => t.slug === b.tripSlug)!;
    what = `ทริป / Trip ${trip.code}: ${trip.title.th} / ${trip.title.en}`;
    lines.push(["รายการ / Booking", what]);
    lines.push(["วันที่ / Date", d(b.date)]);
    lines.push([
      "จำนวนคน / Group size",
      `${b.groupSize}${b.belowMinimum ? ` (น้อยกว่าขั้นต่ำ ${trip.minGroup} คน / below the ${trip.minGroup}-person minimum)` : ""}`,
    ]);
  }
  lines.push(["ชื่อ / Name", b.name]);
  lines.push(["ติดต่อกลับ / Reply to", b.contact]);
  lines.push(["ภาษา / Language", b.lang === "th" ? "ไทย" : "English"]);
  lines.push(["ข้อความ / Notes", b.notes || "-"]);
  return { what, lines };
}

export async function POST(request: Request) {
  let input: BookingInput;
  try {
    input = (await request.json()) as BookingInput;
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  // Bots that fill in the hidden field get a normal-looking reply and nothing is sent.
  if (input.website) return Response.json({ ok: true });

  const [trips, stays] = await Promise.all([getTrips(), getStays()]);
  const camping = stays.find((s) => s.id === "camping");
  const result = validateBooking(input, {
    tripSlugs: trips.map((t) => t.slug),
    maxPitches: camping?.capacity.units ?? 6,
    minGroup: (slug) => trips.find((t) => t.slug === slug)?.minGroup ?? 4,
    today: bangkokToday(new Date()),
  });

  if (!result.ok) {
    return Response.json({ ok: false, error: "invalid", fields: result.errors }, { status: 422 });
  }

  const booking = result.data;
  const { what, lines } = describe(booking, trips);
  const subject = `คำขอจอง / Booking request: ${what} – ${booking.name}`;
  const text = [
    "คำขอจองใหม่จากเว็บไซต์ / New booking request from the website",
    "",
    ...lines.map(([k, v]) => `${k}: ${v}`),
    "",
    "ติดต่อลูกค้าเพื่อยืนยันวันว่างและแจ้งการชำระเงิน / Reply to the guest to confirm availability and payment.",
  ].join("\n");
  const html = `<p>คำขอจองใหม่จากเว็บไซต์ / New booking request from the website</p><table cellpadding="6" style="border-collapse:collapse">${lines
    .map(
      ([k, v]) =>
        `<tr><th align="left" style="border-bottom:1px solid #ddd">${escapeHtml(k)}</th><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table><p>ติดต่อลูกค้าเพื่อยืนยันวันว่างและแจ้งการชำระเงิน / Reply to the guest to confirm availability and payment.</p>`;

  const sent = await sendBookingMail({
    subject,
    text,
    html,
    replyTo: EMAIL.test(booking.contact) ? booking.contact : undefined,
  });

  if (!sent.delivered) {
    return Response.json({ ok: false, error: "delivery" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
