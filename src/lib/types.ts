import type { L10n } from "./i18n";

export type Photo = { src: string; alt: L10n };

export type ShopMode = "hidden" | "coming-soon" | "preview";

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
  shopMode: ShopMode;
  showAvailability: boolean;
  draftBanner: boolean;
  noindex: boolean;
};

export type HomeContent = {
  heroTitle: L10n;
  heroText: L10n;
  heroImage: Photo;
  cafeRoute: L10n;
  exploreRoute: L10n;
};

export type CafeContent = { intro: L10n; photos: Photo[]; directions: L10n };

export type MenuItem = { name: L10n; description: L10n; price: number | null; published: boolean };
export type Menu = { note: L10n; sections: { title: L10n; items: MenuItem[] }[] };

export type StayId = "camping" | "homestay";
export type Stay = {
  id: StayId;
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

export type TripNotice = { date: string; published: boolean; text: L10n };
export type Trip = {
  slug: string;
  code: string;
  order: number;
  published: boolean;
  title: L10n;
  summary: L10n;
  description: L10n;
  pricePerPerson: number;
  minGroup: number;
  maxGroup: number | null;
  inclusions: L10n[];
  meetingPoint: L10n;
  duration: L10n;
  departureTimes: L10n;
  availability: L10n;
  suitability: L10n;
  photos: Photo[];
  notices: TripNotice[];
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

export type StockStatus = "in-stock" | "low" | "out";
export type Fulfilment = "collect" | "delivery" | "both";
export type Product = {
  slug: string;
  published: boolean;
  order: number;
  name: L10n;
  description: L10n;
  price: number;
  stock: StockStatus;
  fulfilment: Fulfilment;
  photo: Photo;
};

export type AvailabilityStatus = "requestable" | "limited" | "unavailable";
export type AvailabilityEntry = { date: string; status: Exclude<AvailabilityStatus, "requestable">; note?: L10n };
export type Availability = {
  updated: string;
  note: L10n;
  camping: AvailabilityEntry[];
  homestay: AvailabilityEntry[];
  trips: AvailabilityEntry[];
};

export type PolicyPage = { updated: string; title: L10n; body: L10n };
