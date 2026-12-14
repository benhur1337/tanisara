/**
 * Reads the bilingual seed content in seed/content/*.json. These files are the
 * starting point only: once seeded, the database is the source of truth and
 * pages are edited in /admin (or re-seeded by an agent).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "../src/lib/i18n";

export type L10n = { th: string; en: string };
export type Photo = { src: string; alt: L10n };

export type Settings = {
  siteName: L10n;
  communityName: L10n;
  tagline: L10n;
  location: L10n;
  address: L10n;
  phoneDisplay: string;
  phoneIntl: string;
  email: string;
  hours: { days: L10n; open: string; close: string }[];
  map: { query: string; lat: string; lng: string; verified: boolean };
  social: { communityFacebook: string; cafeFacebook: string; line: string; messenger: string };
  shopMode: "hidden" | "coming-soon" | "preview";
};

export type Home = {
  heroTitle: L10n;
  heroText: L10n;
  heroImage: Photo;
  cafeRoute: L10n;
  exploreRoute: L10n;
};

export type Cafe = { intro: L10n; photos: Photo[]; directions: L10n };

export type Menu = {
  note: L10n;
  sections: { title: L10n; items: { name: L10n; description: L10n; price: number | null; published: boolean }[] }[];
};

export type StayUnit = {
  id: "camping" | "homestay";
  published: boolean;
  title: L10n;
  summary: L10n;
  description: L10n;
  photos: Photo[];
  capacity: { units: number; label: L10n };
  facilities: L10n[];
  rate: { amount: number | null; unit: L10n; note: L10n };
  checkIn: L10n;
  checkOut: L10n;
  toConfirm: L10n;
};

export type Trip = {
  slug: string;
  code: string;
  order: number;
  published: boolean;
  title: L10n;
  summary: L10n;
  description: L10n;
  pricePerPerson: number | null;
  minGroup: number;
  maxGroup: number | null;
  inclusions: L10n[];
  meetingPoint: L10n;
  duration: L10n;
  departureTimes: L10n;
  availability: L10n;
  suitability: L10n;
  photos: Photo[];
  notices: { date: string; published: boolean; text: L10n }[];
};

export type Story = {
  slug: string;
  date: string;
  published: boolean;
  kind: "story" | "update" | "info";
  title: L10n;
  excerpt: L10n;
  body: L10n;
  photo: Photo;
  relatedTrips: string[];
};

export type Product = {
  slug: string;
  published: boolean;
  order: number;
  name: L10n;
  description: L10n;
  price: number | null;
  stock: "in-stock" | "low" | "out";
  fulfilment: "collect" | "delivery" | "both";
  photo: Photo;
};

export type Policy = { updated: string; title: L10n; body: L10n };

const root = join(process.cwd(), "seed", "content");

function read<T>(path: string): T {
  return JSON.parse(readFileSync(join(root, path), "utf8")) as T;
}

function readAll<T>(dir: string): T[] {
  return readdirSync(join(root, dir))
    .filter((file) => file.endsWith(".json"))
    .map((file) => read<T>(join(dir, file)));
}

export function loadContent() {
  return {
    settings: read<Settings>("settings.json"),
    home: read<Home>("home.json"),
    cafe: read<Cafe>("cafe.json"),
    menu: read<Menu>("menu.json"),
    stay: (["camping", "homestay"] as const).map((unit) => read<StayUnit>(`stay/${unit}.json`)).filter((u) => u.published),
    trips: readAll<Trip>("trips").filter((t) => t.published).sort((a, b) => a.order - b.order),
    stories: readAll<Story>("stories").filter((s) => s.published).sort((a, b) => b.date.localeCompare(a.date)),
    products: readAll<Product>("products").filter((p) => p.published).sort((a, b) => a.order - b.order),
    privacy: read<Policy>("pages/privacy.json"),
    bookingPolicy: read<Policy>("pages/booking-policy.json"),
  };
}

export type Content = ReturnType<typeof loadContent>;

export function t(value: L10n | undefined | null, lang: Locale): string {
  if (!value) return "";
  return value[lang] || value.th || value.en || "";
}

export function formatDate(iso: string, lang: Locale): string {
  const date = new Date(`${iso}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  }).format(date);
}

export function formatBaht(amount: number, lang: Locale): string {
  const n = new Intl.NumberFormat(lang === "th" ? "th-TH" : "en-GB").format(amount);
  return lang === "th" ? `${n} บาท` : `THB ${n}`;
}

export function mapUrl(settings: Settings): string {
  const { lat, lng, query } = settings.map;
  const q = lat && lng ? `${lat},${lng}` : query;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
