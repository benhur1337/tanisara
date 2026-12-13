import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Availability,
  CafeContent,
  HomeContent,
  Menu,
  PolicyPage,
  Product,
  Settings,
  Stay,
  StayId,
  Story,
  Trip,
} from "./types";

/**
 * All editable content lives as JSON in /content, so it can be edited through
 * the CMS at /admin (Decap CMS commits the files to the repository) or by hand.
 */
const CONTENT_DIR = path.join(process.cwd(), "content");

async function readJson<T>(file: string): Promise<T> {
  const raw = await fs.readFile(path.join(CONTENT_DIR, file), "utf8");
  return JSON.parse(raw) as T;
}

async function readFolder<T>(folder: string): Promise<T[]> {
  const dir = path.join(CONTENT_DIR, folder);
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).sort();
  return Promise.all(files.map((f) => readJson<T>(path.join(folder, f))));
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  return readJson<Settings>("settings.json");
}

export async function getHome(): Promise<HomeContent> {
  "use cache";
  return readJson<HomeContent>("home.json");
}

export async function getCafe(): Promise<CafeContent> {
  "use cache";
  return readJson<CafeContent>("cafe.json");
}

export async function getMenu(): Promise<Menu> {
  "use cache";
  const menu = await readJson<Menu>("menu.json");
  return {
    ...menu,
    sections: menu.sections
      .map((s) => ({ ...s, items: s.items.filter((i) => i.published !== false) }))
      .filter((s) => s.items.length > 0),
  };
}

export async function getStays(): Promise<Stay[]> {
  "use cache";
  const order: StayId[] = ["camping", "homestay"];
  const stays = await Promise.all(order.map((id) => readJson<Stay>(`stay/${id}.json`)));
  return stays.filter((s) => s.published);
}

export async function getTrips(): Promise<Trip[]> {
  "use cache";
  const trips = await readFolder<Trip>("trips");
  return trips
    .filter((t) => t.published)
    .map((t) => ({
      ...t,
      notices: (t.notices ?? []).filter((n) => n.published).sort((a, b) => b.date.localeCompare(a.date)),
    }))
    .sort((a, b) => a.order - b.order);
}

export async function getTrip(slug: string): Promise<Trip | undefined> {
  return (await getTrips()).find((t) => t.slug === slug);
}

export async function getStories(): Promise<Story[]> {
  "use cache";
  const stories = await readFolder<Story>("stories");
  return stories.filter((s) => s.published).sort((a, b) => b.date.localeCompare(a.date));
}

export async function getStory(slug: string): Promise<Story | undefined> {
  return (await getStories()).find((s) => s.slug === slug);
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  const products = await readFolder<Product>("products");
  return products.filter((p) => p.published).sort((a, b) => a.order - b.order);
}

export async function getAvailability(): Promise<Availability> {
  "use cache";
  return readJson<Availability>("availability.json");
}

export async function getPolicy(name: "privacy" | "booking-policy"): Promise<PolicyPage> {
  "use cache";
  return readJson<PolicyPage>(`pages/${name}.json`);
}
