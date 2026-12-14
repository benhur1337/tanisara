/**
 * tanisara's pages as PageDocuments, one set per language. Each page follows
 * the same catalogue rhythm: a sun-yellow header band with a chip and the display-serif
 * title, bands of tiles separated by surface or hairline, and one orange
 * booking call-out. Run `npm run seed` to write them to the database.
 */
import type { PageDocument, PageNode } from "papacms-core";
import { footerSlug, navbarSlug, type Locale } from "../src/lib/i18n";
import {
  band,
  caption,
  card,
  chip,
  color,
  column,
  display,
  form,
  gallery,
  heading,
  link,
  notice,
  onOrange,
  page,
  photo,
  primary,
  prose,
  row,
  ruled,
  secondary,
  text,
  type,
  type Surface,
} from "./blocks";
import { formatBaht, formatDate, mapUrl, t, type Content, type Story, type Trip } from "./content";

export type SeedPage = { slug: string; title: string; content: PageDocument };

const copy = {
  th: {
    siteName: "ธนิสราฟาร์ม",
    nav: {
      cafe: "คาเฟ่",
      stay: "ที่พัก",
      trips: "ทริปนำเที่ยว",
      explore: "เที่ยวลำพญากลาง",
      shop: "ร้านค้า",
      contact: "ติดต่อเรา",
      book: "จอง",
      privacy: "นโยบายความเป็นส่วนตัว",
      bookingPolicy: "เงื่อนไขการจอง",
    },
    home: {
      title: "หน้าแรก",
      visitCafe: "แวะคาเฟ่ธนิสราฟาร์ม",
      explore: "เที่ยวลำพญากลาง",
      offersTitle: "มาจิบกาแฟ ค้างคืน หรือออกไปเที่ยวกับไกด์ท้องถิ่น",
      cafeCard: "กาแฟ เครื่องดื่ม และของกินเล่น พร้อมวิวหุบเขา",
      stayCard: (pitches: number, rooms: number) => `ลานกางเต็นท์ ${pitches} ลาน และห้องโฮมสเตย์ ${rooms} ห้อง เดินไปคาเฟ่ได้`,
      tripsCard: (from: string) => `ทริปน้ำตก เดินเขา และชมพระอาทิตย์ตกกับไกด์ท้องถิ่น เริ่มต้น ${from} ต่อคน`,
      seeCafe: "ดูเมนูและเวลาเปิด",
      seeStay: "ดูแคมป์ปิ้งและโฮมสเตย์",
      seeTrips: "ดูทั้งสามทริป",
      bookCta: "ส่งคำขอจอง",
      bookText: "บอกเราว่าอยากทำอะไร วันไหน แล้วเราจะติดต่อกลับเพื่อยืนยัน",
      latestFrom: "ข่าวล่าสุดจากลำพญากลางบ้านฉัน",
      allStories: "เรื่องเล่าและข่าวทั้งหมด",
    },
    cafe: {
      title: "คาเฟ่",
      menu: "เมนู",
      hours: "เวลาเปิด",
      directions: "การเดินทาง",
      contact: "ติดต่อคาเฟ่",
      alsoHere: "ที่ธนิสราฟาร์มยังมี",
      stayLink: "พักค้างคืน",
      tripsLink: "ไปทริปกับไกด์",
    },
    stay: {
      title: "ที่พัก",
      intro: "พักค้างคืนได้สองแบบ กางเต็นท์บนลานหญ้า หรือพักในห้องโฮมสเตย์",
      facilities: "สิ่งอำนวยความสะดวก",
      rate: "ราคา",
      capacity: "รองรับ",
      checkIn: "เช็กอิน",
      checkOut: "เช็กเอาต์",
      request: (name: string) => `ขอจอง${name}`,
    },
    trips: {
      title: "ทริปนำเที่ยว",
      intro: "สามทริปกับไกด์ท้องถิ่น ราคาต่อคน สำหรับกลุ่ม 4 คนขึ้นไป รวมรถรับ–ส่ง ของว่าง น้ำดื่ม และไกด์",
      perPerson: "ต่อคน",
      minGroup: (n: number) => `ขั้นต่ำ ${n} คน`,
      maxGroup: (n: number) => `สูงสุด ${n} คน`,
      details: "รายละเอียดทริป",
      included: "ราคารวม",
      meetingPoint: "จุดนัดพบ",
      duration: "ระยะเวลา",
      departure: "เวลาออกเดินทาง",
      availability: "ช่วงเวลาและฤดูกาล",
      suitability: "ข้อควรรู้",
      notices: "อัปเดตเส้นทางและฤดูกาล",
      request: "ขอจองทริปนี้",
      trip: (code: string) => `ทริป ${code}`,
      smallGroups: "มาไม่ถึง 4 คน? ส่งคำขอมาได้เลย เราจะแจ้งว่าจัดทริปได้หรือไม่",
      allTrips: "← ทริปทั้งหมด",
      relatedStories: "เรื่องเล่าที่เกี่ยวข้อง",
      seeTrip: "ดูรายละเอียดทริป",
      priceOnRequest: "สอบถามราคา",
    },
    explore: {
      title: "เที่ยวลำพญากลาง",
      intro: "เรื่องเล่า ข่าวตามฤดูกาล และข้อมูลสำหรับผู้มาเยือน จากลำพญากลางบ้านฉัน ชุมชนรอบ ๆ คาเฟ่",
      kinds: { story: "เรื่องเล่า", update: "อัปเดต", info: "ข้อมูลผู้มาเยือน" },
      readMore: "อ่านต่อ",
      relatedTrips: "ไปกับไกด์ท้องถิ่น",
      back: "← เรื่องเล่าและข่าวทั้งหมด",
      followCommunity: "ติดตามลำพญากลางบ้านฉันบน Facebook",
    },
    book: {
      title: "ส่งคำขอจอง",
      intro:
        "เลือกสิ่งที่อยากจองแล้วส่งคำขอมาได้เลย คุณธนนท์จะติดต่อกลับเพื่อยืนยันวันว่าง และแจ้งวิธีชำระเงินหรือมัดจำ (ถ้ามี)",
      howTitle: "หลังจากส่งคำขอ",
      how: "คำขอนี้ยังไม่ใช่การยืนยันการจอง เราจะติดต่อกลับทางเบอร์โทร LINE หรืออีเมลที่คุณให้ไว้ เพื่อยืนยันวันว่างและรายละเอียด",
      tripsTitle: "ทริปนำเที่ยว",
      tripsNote: "ทริปจัดสำหรับกลุ่ม 4 คนขึ้นไป ถ้ามาน้อยกว่านั้นส่งคำขอมาได้ เราจะแจ้งว่าจัดได้หรือไม่",
      callTitle: "อยากคุยกันก่อน?",
      call: (phone: string) => `โทร ${phone}`,
      policy: "อ่านเงื่อนไขการจอง",
      formName: "คำขอจอง (ไทย)",
      fields: {
        item: "อยากจองอะไร",
        itemPlaceholder: "เลือกแคมป์ปิ้ง โฮมสเตย์ หรือทริป",
        date: "วันที่เข้าพัก หรือวันที่ต้องการไปทริป",
        datePlaceholder: "เช่น ส. 20 ธ.ค. 2569",
        departure: "วันที่ออก (สำหรับที่พัก)",
        departurePlaceholder: "เช่น อา. 21 ธ.ค. 2569",
        people: "จำนวนคน (และจำนวนเต็นท์ ถ้ากางเต็นท์)",
        peoplePlaceholder: "เช่น 4 คน 2 เต็นท์",
        name: "ชื่อของคุณ",
        contact: "เบอร์โทร หรือ LINE ID",
        contactPlaceholder: "ให้เราติดต่อกลับทางไหน",
        email: "อีเมล (ไม่บังคับ)",
        notes: "ข้อความเพิ่มเติม (ไม่บังคับ)",
        notesPlaceholder: "เช่น เวลาที่จะมาถึง มีเด็กมาด้วย หรือคำถามอื่น ๆ",
        agree: "ฉันได้อ่านและยอมรับเงื่อนไขการจอง",
      },
      camping: "แคมป์ปิ้ง",
      homestay: "โฮมสเตย์",
      tripOption: (code: string, name: string) => `ทริป ${code}: ${name}`,
      send: "ส่งคำขอจอง",
      success:
        "ส่งคำขอแล้ว ขอบคุณค่ะ เราได้รับคำขอของคุณแล้ว และจะติดต่อกลับเพื่อยืนยันวันว่าง คำขอนี้ยังไม่ใช่การยืนยันการจอง",
    },
    shop: {
      title: "ร้านค้า",
      comingSoonTitle: "ร้านค้าเร็ว ๆ นี้",
      comingSoon: "เรากำลังเตรียมร้านค้าเล็ก ๆ สำหรับของจากคาเฟ่และชุมชน ถ้าสนใจสินค้า ส่งข้อความมาถามได้เลย",
      enquire: "สอบถามสินค้า",
      previewNote: "ตัวอย่างร้านค้า: สินค้าในหน้านี้เป็นตัวอย่าง ระบบชำระเงินออนไลน์จะเพิ่มในระยะถัดไป",
      fulfilment: { collect: "รับที่คาเฟ่", delivery: "จัดส่งได้", both: "รับที่คาเฟ่หรือจัดส่ง" },
      stock: { "in-stock": "มีสินค้า", low: "เหลือน้อย", out: "สินค้าหมด" },
      enquireItem: "สอบถามสินค้านี้",
    },
    contact: {
      title: "ติดต่อเรา",
      intro: "โทร อีเมล หรือทักทาง Facebook ได้เลย ถ้าจะจองที่พักหรือทริป ส่งแบบฟอร์มจองจะเร็วที่สุด",
      call: (phone: string) => `โทร ${phone}`,
      email: "อีเมล",
      facebook: "ลำพญากลางบ้านฉัน บน Facebook",
      cafeFacebook: "ธนิสราฟาร์ม บน Facebook",
      line: "แชททาง LINE",
      messenger: "ส่งข้อความทาง Messenger",
      hours: "เวลาเปิดคาเฟ่",
      address: "ที่อยู่",
      openMap: "เปิดแผนที่",
      mapUnverified: "รอยืนยันหมุดแผนที่ก่อนเปิดเว็บไซต์",
      bookInstead: "ส่งคำขอจอง",
      channels: "ช่องทางติดต่อ",
    },
    footer: {
      about: "คาเฟ่ แคมป์ปิ้ง โฮมสเตย์ และทริปนำเที่ยวท้องถิ่น ที่ลำพญากลาง มวกเหล็ก สระบุรี",
      visit: "มาเที่ยว",
      contact: "ติดต่อ",
      hours: "เวลาเปิด",
      policies: "นโยบาย",
      admin: "แก้ไขเนื้อหา",
    },
    updated: "แก้ไขล่าสุด",
    toConfirm: "รอยืนยัน",
    rateOnRequest: "สอบถามราคา",
  },
  en: {
    siteName: "tanisaraCafe",
    nav: {
      cafe: "Café",
      stay: "Stay",
      trips: "Guided trips",
      explore: "Explore",
      shop: "Shop",
      contact: "Contact",
      book: "Book",
      privacy: "Privacy policy",
      bookingPolicy: "Booking policy",
    },
    home: {
      title: "Home",
      visitCafe: "Visit tanisaraCafe",
      explore: "Explore Lamphayaklang",
      offersTitle: "Come for coffee, stay the night, or head out with a guide",
      cafeCard: "Coffee, drinks and snacks with a view of the valley.",
      stayCard: (pitches: number, rooms: number) =>
        `Space for ${pitches} tents and ${rooms === 1 ? "one homestay room" : `${rooms} homestay rooms`}, a short walk from the café.`,
      tripsCard: (from: string) => `Waterfall, hill and sunset trips with a local guide, from ${from} per person.`,
      seeCafe: "See menu and hours",
      seeStay: "See camping and homestay",
      seeTrips: "See the three trips",
      bookCta: "Request a booking",
      bookText: "Tell us what you'd like to do and when. We'll reply to confirm.",
      latestFrom: "Latest from Lamphayaklang Country",
      allStories: "All stories and updates",
    },
    cafe: {
      title: "Café",
      menu: "Menu",
      hours: "Opening hours",
      directions: "Getting here",
      contact: "Contact the café",
      alsoHere: "Also at tanisaraCafe",
      stayLink: "Stay overnight",
      tripsLink: "Join a guided trip",
    },
    stay: {
      title: "Stay",
      intro: "Two ways to spend the night: under canvas on the camping ground, or in our homestay room.",
      facilities: "Facilities",
      rate: "Rate",
      capacity: "Capacity",
      checkIn: "Arrival",
      checkOut: "Departure",
      request: (name: string) => `Request ${name.toLowerCase()}`,
    },
    trips: {
      title: "Guided trips",
      intro:
        "Three trips with a local guide. Each is priced per person for groups of four or more, and includes transport, snacks, drinking water and the guide.",
      perPerson: "per person",
      minGroup: (n: number) => `Minimum ${n} people`,
      maxGroup: (n: number) => `Up to ${n} people`,
      details: "Trip details",
      included: "Included",
      meetingPoint: "Meeting point",
      duration: "Duration",
      departure: "Departure times",
      availability: "Availability and season",
      suitability: "Good to know",
      notices: "Route and seasonal updates",
      request: "Request this trip",
      trip: (code: string) => `Trip ${code}`,
      smallGroups: "Fewer than four of you? Send a request anyway and we'll tell you if we can run the trip.",
      allTrips: "← All trips",
      relatedStories: "Related stories",
      seeTrip: "See trip details",
      priceOnRequest: "Price on request",
    },
    explore: {
      title: "Explore Lamphayaklang",
      intro:
        "Stories, seasonal updates and visitor information from Lamphayaklang Country, the community around the café.",
      kinds: { story: "Story", update: "Update", info: "Visitor info" },
      readMore: "Read",
      relatedTrips: "Go there with a guide",
      back: "← All stories and updates",
      followCommunity: "Follow Lamphayaklang Country on Facebook",
    },
    book: {
      title: "Request a booking",
      intro:
        "Choose what you'd like to book and send us a request. Khun Thanon will reply to confirm availability and explain any payment or deposit.",
      howTitle: "After you send it",
      how: "A request is not yet a confirmed booking. We'll contact you by phone, LINE or email to confirm availability and the details.",
      tripsTitle: "Guided trips",
      tripsNote:
        "Trips run for groups of four or more. Smaller groups are welcome to send a request and we'll let you know if we can run the trip.",
      callTitle: "Rather talk first?",
      call: (phone: string) => `Call ${phone}`,
      policy: "Read the booking policy",
      formName: "Booking request (English)",
      fields: {
        item: "What would you like to book?",
        itemPlaceholder: "Camping, homestay or a trip",
        date: "Arrival date, or preferred trip date",
        datePlaceholder: "e.g. Sat 20 Dec 2026",
        departure: "Departure date (for stays)",
        departurePlaceholder: "e.g. Sun 21 Dec 2026",
        people: "Number of people (and tents, if camping)",
        peoplePlaceholder: "e.g. 4 people, 2 tents",
        name: "Your name",
        contact: "Phone or LINE ID",
        contactPlaceholder: "How should we reply to you?",
        email: "Email (optional)",
        notes: "Notes (optional)",
        notesPlaceholder: "Arrival time, children in the group, or any questions",
        agree: "I have read and accept the booking policy",
      },
      camping: "Camping",
      homestay: "Homestay",
      tripOption: (code: string, name: string) => `Trip ${code}: ${name}`,
      send: "Send booking request",
      success:
        "Request sent. Thank you — we've received your request and will contact you to confirm availability. This is not yet a confirmed booking.",
    },
    shop: {
      title: "Shop",
      comingSoonTitle: "Shop coming soon",
      comingSoon:
        "We're getting a small shop ready with things from the café and the community. To ask about a product now, send us a message.",
      enquire: "Ask about a product",
      previewNote:
        "Shop preview: these are sample products to show how the shop will work. Online checkout will come in a later phase.",
      fulfilment: { collect: "Collect at the café", delivery: "Delivery available", both: "Collect or delivery" },
      stock: { "in-stock": "In stock", low: "Only a few left", out: "Out of stock" },
      enquireItem: "Ask about this item",
    },
    contact: {
      title: "Contact",
      intro: "Call, email or message us on Facebook. For stays and trips, the booking form is the quickest way.",
      call: (phone: string) => `Call ${phone}`,
      email: "Email",
      facebook: "Lamphayaklang Country on Facebook",
      cafeFacebook: "tanisaraCafe on Facebook",
      line: "Chat on LINE",
      messenger: "Message on Messenger",
      hours: "Café opening hours",
      address: "Address",
      openMap: "Open map",
      mapUnverified: "Map pin to be verified before launch.",
      bookInstead: "Request a booking",
      channels: "Ways to reach us",
    },
    footer: {
      about: "Café, camping, homestay and guided local trips in Lamphayaklang, Muak Lek, Saraburi.",
      visit: "Visit",
      contact: "Contact",
      hours: "Opening hours",
      policies: "Policies",
      admin: "Edit content",
    },
    updated: "Last updated",
    toConfirm: "To be confirmed",
    rateOnRequest: "Rate on request",
  },
};

type Copy = (typeof copy)["th"];

// ------------------------------------------------------------ shared parts

/** Header band: a chip, the display-serif title, and an intro. */
function pageHeader(kicker: string, title: string, intro?: string, extra: PageNode[] = []): PageNode {
  return band(
    "Page header",
    [
      column(
        [chip(kicker, { tone: "strong" }), display(title), ...(intro ? [text(intro, { style: type.lead, color: color.deep })] : []), ...extra],
        { gap: "16px", align: "start" },
      ),
    ],
    // Every page opens on a sun-yellow band; extras must use the "sun" surface.
    { surface: "sun", padding: "48px 0px 40px" },
  );
}

/** Section heading with an optional "see all" link on the right. */
function sectionHead(title: string, more?: { label: string; href: string; surface?: Surface }): PageNode {
  if (!more) return heading(title);
  return row([heading(title), link(more.label, more.href, { surface: more.surface })], {
    justify: "between",
    align: "start",
    gap: "12px",
  });
}

function hoursLines(c: Content, lang: Locale): string {
  return c.settings.hours.map((h) => `${t(h.days, lang)}  ${h.open}–${h.close}`).join("\n");
}

function tripPrice(trip: Trip, lang: Locale, l: Copy): string {
  return trip.pricePerPerson ? `${formatBaht(trip.pricePerPerson, lang)} ${l.trips.perPerson}` : l.trips.priceOnRequest;
}

function tripGroup(trip: Trip, l: Copy): string {
  return [l.trips.minGroup(trip.minGroup), trip.maxGroup ? l.trips.maxGroup(trip.maxGroup) : ""]
    .filter(Boolean)
    .join(" · ");
}

function latestNotice(trip: Trip) {
  return trip.notices.filter((n) => n.published).sort((a, b) => b.date.localeCompare(a.date))[0];
}

/** A catalogue tile: square-ish photo, chip, title, price/meta, link. */
function tripTile(trip: Trip, lang: Locale, l: Copy): PageNode {
  const notice = latestNotice(trip);
  return column(
    [
      photo(trip.photos[0]?.src ?? "/images/placeholders/valley.svg", t(trip.photos[0]?.alt, lang)),
      column(
        [
          chip(l.trips.trip(trip.code)),
          heading(t(trip.title, lang), { style: type.h3 }),
          text(t(trip.summary, lang), { style: type.small }),
          text(`${tripPrice(trip, lang, l)} · ${tripGroup(trip, l)}`, { style: type.title, color: color.deep }),
          ...(notice ? [caption(`${formatDate(notice.date, lang)} — ${t(notice.text, lang)}`, { color: color.brown })] : []),
          link(l.trips.seeTrip, `/${lang}/trips/${trip.slug}`),
        ],
        { gap: "8px", align: "start", padding: "4px 0px 0px" },
      ),
    ],
    { gap: "12px" },
  );
}

function storyTile(story: Story, lang: Locale, l: Copy): PageNode {
  return column(
    [
      photo(story.photo.src, t(story.photo.alt, lang)),
      column(
        [
          column([chip(l.explore.kinds[story.kind]), caption(formatDate(story.date, lang))], { gap: "6px", align: "start" }),
          heading(t(story.title, lang), { style: type.h3 }),
          text(t(story.excerpt, lang), { style: type.small }),
          link(l.explore.readMore, `/${lang}/explore/${story.slug}`),
        ],
        { gap: "8px", align: "start", padding: "4px 0px 0px" },
      ),
    ],
    { gap: "12px" },
  );
}

/** Lay tiles out three (or four) to a row, padding the last row. */
function tileRows(tiles: PageNode[], perRow = 3): PageNode[] {
  const rows: PageNode[] = [];
  for (let i = 0; i < tiles.length; i += perRow) {
    const slice = tiles.slice(i, i + perRow);
    while (slice.length < perRow) slice.push(column([], { name: "Spacer" }));
    rows.push(row(slice, { gap: "24px" }));
  }
  return rows;
}

function bookPanel(lang: Locale, l: Copy): PageNode {
  return band(
    "Book",
    [
      row(
        [
          column(
            [
              heading(l.home.bookCta),
              text(l.home.bookText, { color: color.deep }),
            ],
            { gap: "8px" },
          ),
          column([onOrange(l.home.bookCta, `/${lang}/book`)], { align: "start", justify: "center" }),
        ],
        { align: "center" },
      ),
    ],
    { surface: "orange", padding: "40px 0px" },
  );
}

/** A labelled fact with a hairline above it (rate, check-in, meeting point). */
function fact(label: string, value: string): PageNode {
  return ruled([caption(label), text(value)]);
}

// ------------------------------------------------------------------ pages

function homePage(c: Content, lang: Locale, l: Copy): SeedPage {
  const camping = c.stay.find((s) => s.id === "camping");
  const homestay = c.stay.find((s) => s.id === "homestay");
  const fromPrice = Math.min(...c.trips.map((trip) => trip.pricePerPerson ?? Infinity));

  return {
    slug: `/${lang}`,
    title: l.home.title,
    content: page([
      band(
        "Hero",
        [
          row(
            [
              photo(c.home.heroImage.src, t(c.home.heroImage.alt, lang), [4, 3]),
              column(
                [
                  chip(t(c.settings.location, lang), { tone: "strong" }),
                  display(t(c.home.heroTitle, lang)),
                  text(t(c.home.heroText, lang)),
                  row([primary(l.home.bookCta, `/${lang}/book`), secondary(l.home.seeCafe, `/${lang}/cafe`, "sun")], {
                    gap: "12px",
                    padding: "8px 0px 0px",
                  }),
                ],
                { gap: "20px", justify: "center", align: "start" },
              ),
            ],
            { gap: "40px", align: "center" },
          ),
        ],
        { surface: "sun", padding: "40px 0px" },
      ),
      band("Two routes", [
        row([
          card([
            caption(t(c.settings.siteName, lang)),
            heading(l.home.visitCafe, { style: type.h3 }),
            text(t(c.home.cafeRoute, lang), { style: type.small }),
            link(l.home.seeCafe, `/${lang}/cafe`),
          ], { align: "start" }),
          card([
            caption(t(c.settings.communityName, lang)),
            heading(l.home.explore, { style: type.h3 }),
            text(t(c.home.exploreRoute, lang), { style: type.small }),
            link(l.home.allStories, `/${lang}/explore`),
          ], { align: "start" }),
        ]),
      ]),
      band("Offers", [
        sectionHead(l.home.offersTitle),
        row([
          column([
            photo(c.cafe.photos[0].src, t(c.cafe.photos[0].alt, lang)),
            heading(l.nav.cafe, { style: type.h3 }),
            text(l.home.cafeCard, { style: type.small }),
            link(l.home.seeCafe, `/${lang}/cafe`),
          ], { align: "start", gap: "8px" }),
          column([
            photo(camping?.photos[0].src ?? "/images/placeholders/camping.svg", t(camping?.photos[0].alt, lang)),
            heading(l.nav.stay, { style: type.h3 }),
            text(l.home.stayCard(camping?.capacity.units ?? 0, homestay?.capacity.units ?? 0), { style: type.small }),
            link(l.home.seeStay, `/${lang}/stay`),
          ], { align: "start", gap: "8px" }),
          column([
            photo(c.trips[0].photos[0].src, t(c.trips[0].photos[0].alt, lang)),
            heading(l.nav.trips, { style: type.h3 }),
            text(l.home.tripsCard(Number.isFinite(fromPrice) ? formatBaht(fromPrice, lang) : l.trips.priceOnRequest), {
              style: type.small,
            }),
            link(l.home.seeTrips, `/${lang}/trips`),
          ], { align: "start", gap: "8px" }),
        ]),
      ]),
      band("Latest stories", [
        sectionHead(l.home.latestFrom, { label: l.home.allStories, href: `/${lang}/explore` }),
        ...tileRows(c.stories.slice(0, 3).map((story) => storyTile(story, lang, l))),
      ]),
      bookPanel(lang, l),
    ]),
  };
}

function cafePage(c: Content, lang: Locale, l: Copy): SeedPage {
  const s = c.settings;
  const sections = c.menu.sections.map((section) =>
    column(
      [
        heading(t(section.title, lang), { style: type.h3 }),
        ...section.items
          .filter((item) => item.published)
          .map((item) =>
            ruled([
              text(t(item.name, lang), { style: type.title, color: color.deep }),
              caption(
                [item.price ? formatBaht(item.price, lang) : "", t(item.description, lang)].filter(Boolean).join(" · "),
              ),
            ]),
          ),
      ],
      { gap: "12px" },
    ),
  );

  return {
    slug: `/${lang}/cafe`,
    title: l.cafe.title,
    content: page([
      pageHeader(t(s.siteName, lang), l.cafe.title, t(c.cafe.intro, lang)),
      band("Photos", [row(c.cafe.photos.map((p) => photo(p.src, t(p.alt, lang))), { gap: "16px" })], {
        padding: "40px 0px 30px",
      }),
      band("Menu", [sectionHead(l.cafe.menu), notice(t(c.menu.note, lang)), row(sections, { gap: "32px" })]),
      band(
        "Visit",
        [
          row([
            column([heading(l.cafe.hours, { style: type.h3 }), text(hoursLines(c, lang))]),
            column([
              heading(l.cafe.directions, { style: type.h3 }),
              ...prose(t(c.cafe.directions, lang), { style: type.small }),
              column([secondary(l.contact.openMap, mapUrl(s), "tint")], { align: "start" }),
            ]),
            column(
              [
                heading(l.cafe.contact, { style: type.h3 }),
                link(l.contact.call(s.phoneDisplay), `tel:${s.phoneIntl}`, { surface: "tint" }),
                link(s.email, `mailto:${s.email}`, { surface: "tint", weight: "400" }),
                link(l.contact.cafeFacebook, s.social.cafeFacebook, { surface: "tint", weight: "400" }),
              ],
              { align: "start" },
            ),
          ], { gap: "32px" }),
        ],
        { surface: "tint" },
      ),
      band("Also here", [
        sectionHead(l.cafe.alsoHere),
        row([
          card([heading(l.cafe.stayLink, { style: type.h3 }), text(l.stay.intro, { style: type.small }), link(l.home.seeStay, `/${lang}/stay`)], { align: "start" }),
          card([heading(l.cafe.tripsLink, { style: type.h3 }), text(l.trips.intro, { style: type.small }), link(l.home.seeTrips, `/${lang}/trips`)], { align: "start" }),
        ]),
      ]),
    ]),
  };
}

function stayPage(c: Content, lang: Locale, l: Copy): SeedPage {
  const units = c.stay.map((unit, index) => {
    const surface: Surface = index % 2 === 1 ? "tint" : "canvas";
    const rate = unit.rate.amount
      ? `${formatBaht(unit.rate.amount, lang)} ${t(unit.rate.unit, lang)}`
      : `${t(unit.rate.note, lang) || l.rateOnRequest} · ${t(unit.rate.unit, lang)}`;

    return band(
      t(unit.title, lang),
      [
        row(
          [
            gallery(unit.photos.map((p) => ({ src: p.src, alt: t(p.alt, lang) }))),
            column(
              [
                heading(t(unit.title, lang)),
                text(t(unit.summary, lang), { style: type.bodyBold, color: color.deep }),
                text(t(unit.description, lang)),
                row([fact(l.stay.capacity, t(unit.capacity.label, lang)), fact(l.stay.rate, rate)], { gap: "24px" }),
                row([fact(l.stay.checkIn, t(unit.checkIn, lang)), fact(l.stay.checkOut, t(unit.checkOut, lang))], {
                  gap: "24px",
                }),
                ruled([
                  caption(l.stay.facilities),
                  text(unit.facilities.map((f) => `— ${t(f, lang)}`).join("\n"), { style: type.small }),
                ]),
                notice(t(unit.toConfirm, lang)),
                column([primary(l.stay.request(t(unit.title, lang)), `/${lang}/book`)], { align: "start" }),
              ],
              { gap: "16px" },
            ),
          ],
          { gap: "40px", align: "start" },
        ),
      ],
      { surface },
    );
  });

  return {
    slug: `/${lang}/stay`,
    title: l.stay.title,
    content: page([pageHeader(t(c.settings.siteName, lang), l.stay.title, l.stay.intro), ...units]),
  };
}

function tripsPage(c: Content, lang: Locale, l: Copy): SeedPage {
  const included = c.trips[0]?.inclusions.map((i) => t(i, lang)).join(" · ") ?? "";
  return {
    slug: `/${lang}/trips`,
    title: l.trips.title,
    content: page([
      pageHeader(t(c.settings.communityName, lang), l.trips.title, l.trips.intro),
      band("Trips", tileRows(c.trips.map((trip) => tripTile(trip, lang, l)))),
      band(
        "Included",
        [
          row([
            column([heading(l.trips.included, { style: type.h3 }), text(included)]),
            column([text(l.trips.smallGroups), column([primary(l.home.bookCta, `/${lang}/book`)], { align: "start" })]),
          ], { gap: "32px" }),
        ],
        { surface: "tint" },
      ),
    ]),
  };
}

function tripPage(c: Content, trip: Trip, lang: Locale, l: Copy): SeedPage {
  const notices = trip.notices.filter((n) => n.published).sort((a, b) => b.date.localeCompare(a.date));
  const related = c.stories.filter((s) => s.relatedTrips.includes(trip.slug));
  const others = c.trips.filter((other) => other.slug !== trip.slug);

  return {
    slug: `/${lang}/trips/${trip.slug}`,
    title: t(trip.title, lang),
    content: page([
      band(
        "Trip",
        [
          link(l.trips.allTrips, `/${lang}/trips`, { weight: "400" }),
          row(
            [
              photo(trip.photos[0]?.src ?? "/images/placeholders/valley.svg", t(trip.photos[0]?.alt, lang)),
              column(
                [
                  chip(l.trips.trip(trip.code)),
                  display(t(trip.title, lang)),
                  text(t(trip.description, lang)),
                  ruled(
                    [
                      heading(tripPrice(trip, lang, l), { style: type.h2 }),
                      caption(tripGroup(trip, l)),
                    ],
                    { padding: "16px 0px 0px" },
                  ),
                  column([primary(l.trips.request, `/${lang}/book`)], { align: "start" }),
                  caption(l.trips.smallGroups),
                ],
                { gap: "16px" },
              ),
            ],
            { gap: "40px", align: "start" },
          ),
        ],
        { padding: "32px 0px 40px", gap: "24px" },
      ),
      ...(notices.length
        ? [
            band("Route updates", [
              heading(l.trips.notices, { style: type.h3 }),
              ...notices.map((n) => notice(`${formatDate(n.date, lang)} — ${t(n.text, lang)}`)),
            ], { padding: "0px 0px 30px", gap: "12px" }),
          ]
        : []),
      band(
        "Details",
        [
          heading(l.trips.details),
          row([
            column([fact(l.trips.included, trip.inclusions.map((i) => t(i, lang)).join(" · ")), fact(l.trips.meetingPoint, t(trip.meetingPoint, lang))], { gap: "20px" }),
            column([fact(l.trips.duration, t(trip.duration, lang)), fact(l.trips.departure, t(trip.departureTimes, lang))], { gap: "20px" }),
            column([fact(l.trips.availability, t(trip.availability, lang)), fact(l.trips.suitability, t(trip.suitability, lang))], { gap: "20px" }),
          ], { gap: "32px" }),
        ],
        { surface: "tint" },
      ),
      ...(related.length
        ? [band("Related stories", [sectionHead(l.trips.relatedStories), ...tileRows(related.map((s) => storyTile(s, lang, l)))])]
        : []),
      band("Other trips", [
        sectionHead(l.trips.title, { label: l.trips.allTrips.replace("← ", ""), href: `/${lang}/trips` }),
        ...tileRows(others.map((other) => tripTile(other, lang, l))),
      ]),
    ]),
  };
}

function explorePage(c: Content, lang: Locale, l: Copy): SeedPage {
  return {
    slug: `/${lang}/explore`,
    title: l.explore.title,
    content: page([
      pageHeader(t(c.settings.communityName, lang), l.explore.title, l.explore.intro, [
        link(l.explore.followCommunity, c.settings.social.communityFacebook, { weight: "400", surface: "sun" }),
      ]),
      band("Stories", tileRows(c.stories.map((story) => storyTile(story, lang, l)))),
    ]),
  };
}

function storyPage(c: Content, story: Story, lang: Locale, l: Copy): SeedPage {
  const trips = c.trips.filter((trip) => story.relatedTrips.includes(trip.slug));
  return {
    slug: `/${lang}/explore/${story.slug}`,
    title: t(story.title, lang),
    content: page([
      band(
        "Story",
        [
          link(l.explore.back, `/${lang}/explore`, { weight: "400" }),
          column(
            [
              column([chip(l.explore.kinds[story.kind]), caption(formatDate(story.date, lang))], { gap: "6px", align: "start" }),
              display(t(story.title, lang)),
              text(t(story.excerpt, lang), { style: type.lead }),
            ],
            { gap: "16px", align: "start" },
          ),
          photo(story.photo.src, t(story.photo.alt, lang), [16, 9]),
          column(prose(t(story.body, lang)), { gap: "16px", padding: "8px 0px 0px" }),
        ],
        { padding: "32px 0px 40px", gap: "24px" },
      ),
      ...(trips.length
        ? [band("Related trips", [sectionHead(l.explore.relatedTrips), ...tileRows(trips.map((trip) => tripTile(trip, lang, l)))], { surface: "tint" })]
        : []),
    ]),
  };
}

function bookPage(c: Content, lang: Locale, l: Copy, formId: number): SeedPage {
  return {
    slug: `/${lang}/book`,
    title: l.book.title,
    content: page([
      pageHeader(t(c.settings.siteName, lang), l.book.title, l.book.intro),
      band(
        "Booking",
        [
          row(
            [
              column([form(formId)], { name: "Form" }),
              column(
                [
                  card([heading(l.book.howTitle, { style: type.h3 }), text(l.book.how, { style: type.small })]),
                  card([heading(l.book.tripsTitle, { style: type.h3 }), text(l.book.tripsNote, { style: type.small }), link(l.home.seeTrips, `/${lang}/trips`)], { align: "start" }),
                  card([
                    heading(l.book.callTitle, { style: type.h3 }),
                    link(l.book.call(c.settings.phoneDisplay), `tel:${c.settings.phoneIntl}`),
                    link(l.book.policy, `/${lang}/booking-policy`, { weight: "400" }),
                  ], { align: "start" }),
                ],
                { gap: "16px" },
              ),
            ],
            { gap: "48px", align: "start" },
          ),
        ],
        { padding: "40px 0px 48px" },
      ),
    ]),
  };
}

function shopPage(c: Content, lang: Locale, l: Copy): SeedPage | null {
  const mode = c.settings.shopMode;
  if (mode === "hidden") return null;

  const header = pageHeader(t(c.settings.siteName, lang), l.shop.title);

  if (mode === "coming-soon") {
    return {
      slug: `/${lang}/shop`,
      title: l.shop.title,
      content: page([
        pageHeader(t(c.settings.siteName, lang), l.shop.comingSoonTitle, l.shop.comingSoon, [
          secondary(l.shop.enquire, `/${lang}/contact`, "sun"),
        ]),
      ]),
    };
  }

  const tiles = c.products.map((product) =>
    column(
      [
        photo(product.photo.src, t(product.photo.alt, lang), [1, 1]),
        column(
          [
            text(t(product.name, lang), { style: type.title, color: color.deep }),
            caption(t(product.description, lang)),
            text(product.price ? formatBaht(product.price, lang) : l.rateOnRequest, { style: type.bodyBold, color: color.deep }),
            chip(l.shop.stock[product.stock], { tone: product.stock === "out" ? "brown" : product.stock === "in-stock" ? "olive" : "quiet" }),
            caption(l.shop.fulfilment[product.fulfilment]),
            link(l.shop.enquireItem, `/${lang}/contact`),
          ],
          { gap: "6px", align: "start" },
        ),
      ],
      { gap: "12px" },
    ),
  );

  return {
    slug: `/${lang}/shop`,
    title: l.shop.title,
    content: page([header, band("Products", [notice(l.shop.previewNote), ...tileRows(tiles, 4)])]),
  };
}

function contactPage(c: Content, lang: Locale, l: Copy): SeedPage {
  const s = c.settings;
  const channels: PageNode[] = [
    primary(l.contact.call(s.phoneDisplay), `tel:${s.phoneIntl}`),
    secondary(`${l.contact.email}: ${s.email}`, `mailto:${s.email}`),
    secondary(l.contact.facebook, s.social.communityFacebook),
    secondary(l.contact.cafeFacebook, s.social.cafeFacebook),
    ...(s.social.line ? [secondary(l.contact.line, s.social.line)] : []),
    ...(s.social.messenger ? [secondary(l.contact.messenger, s.social.messenger)] : []),
  ];

  return {
    slug: `/${lang}/contact`,
    title: l.contact.title,
    content: page([
      pageHeader(t(s.siteName, lang), l.contact.title, l.contact.intro),
      band("Channels", [column(channels, { align: "start", gap: "12px" })], { padding: "40px 0px" }),
      band(
        "Find us",
        [
          row([
            column([
              heading(l.contact.address, { style: type.h3 }),
              text(t(s.address, lang)),
              column([secondary(l.contact.openMap, mapUrl(s), "tint")], { align: "start" }),
              ...(s.map.verified ? [] : [caption(l.contact.mapUnverified)]),
            ]),
            column([heading(l.contact.hours, { style: type.h3 }), text(hoursLines(c, lang))]),
          ], { gap: "32px" }),
        ],
        { surface: "tint" },
      ),
      bookPanel(lang, l),
    ]),
  };
}

function policyPage(c: Content, key: "privacy" | "bookingPolicy", lang: Locale, l: Copy): SeedPage {
  const policy = c[key];
  return {
    slug: `/${lang}/${key === "privacy" ? "privacy" : "booking-policy"}`,
    title: t(policy.title, lang),
    content: page([
      pageHeader(t(c.settings.siteName, lang), t(policy.title, lang), undefined, [
        caption(`${l.updated} ${formatDate(policy.updated, lang)}`, { color: color.ink }),
      ]),
      band("Policy", [column(prose(t(policy.body, lang)), { gap: "16px" })], { padding: "40px 0px 48px" }),
    ]),
  };
}

// ------------------------------------------------------------------ chrome

/** Nav links: every button, in order. The /book link becomes the header CTA. */
function navbar(c: Content, lang: Locale, l: Copy): SeedPage {
  const links: [string, string][] = [
    [l.nav.cafe, "cafe"],
    [l.nav.stay, "stay"],
    [l.nav.trips, "trips"],
    [l.nav.explore, "explore"],
    ...(c.settings.shopMode !== "hidden" ? ([[l.nav.shop, "shop"]] as [string, string][]) : []),
    [l.nav.contact, "contact"],
    [l.nav.book, "book"],
  ];
  return {
    slug: navbarSlug(lang),
    title: lang === "th" ? "Navigation bar (ไทย)" : "Navigation bar (English)",
    content: page([row(links.map(([label, path]) => link(label, `/${lang}/${path}`)))]),
  };
}

function footer(c: Content, lang: Locale, l: Copy): SeedPage {
  const s = c.settings;
  const footLink = (label: string, href: string) => link(label, href, { size: "14px", weight: "400" });

  return {
    slug: footerSlug(lang),
    title: lang === "th" ? "Footer (ไทย)" : "Footer (English)",
    content: page([
      row(
        [
          column(
            [heading(l.siteName, { style: type.bodyBold }), text(l.footer.about, { style: type.small }), caption(t(s.location, lang))],
            { gap: "8px" },
          ),
          column(
            [
              heading(l.footer.visit, { style: type.title }),
              footLink(l.nav.cafe, `/${lang}/cafe`),
              footLink(l.nav.stay, `/${lang}/stay`),
              footLink(l.nav.trips, `/${lang}/trips`),
              footLink(l.nav.explore, `/${lang}/explore`),
              footLink(l.nav.book, `/${lang}/book`),
            ],
            { gap: "6px", align: "start" },
          ),
          column(
            [
              heading(l.footer.contact, { style: type.title }),
              footLink(s.phoneDisplay, `tel:${s.phoneIntl}`),
              footLink(s.email, `mailto:${s.email}`),
              footLink(t(s.communityName, lang), s.social.communityFacebook),
              footLink(t(s.siteName, lang), s.social.cafeFacebook),
            ],
            { gap: "6px", align: "start" },
          ),
          column(
            [
              heading(l.footer.hours, { style: type.title }),
              text(hoursLines(c, lang), { style: type.small }),
              heading(l.footer.policies, { style: type.title }),
              footLink(l.nav.privacy, `/${lang}/privacy`),
              footLink(l.nav.bookingPolicy, `/${lang}/booking-policy`),
            ],
            { gap: "6px", align: "start" },
          ),
        ],
        { gap: "32px", padding: "40px 0px 24px" },
      ),
      row(
        [caption(`© ${new Date().getFullYear()} ${l.siteName} · ${t(s.communityName, lang)}`), footLink(l.footer.admin, "/admin")],
        { justify: "between", align: "start", padding: "16px 0px 30px", border: { width: "1px 0px 0px 0px", color: color.hairline } },
      ),
    ]),
  };
}

// ------------------------------------------------------------------- forms

export function bookingForm(c: Content, lang: Locale) {
  const l = copy[lang].book;
  const options = [
    ...c.stay.map((unit) => t(unit.title, lang)),
    ...c.trips.map((trip) => l.tripOption(trip.code, t(trip.title, lang))),
  ];
  const field = (
    type: "text" | "email" | "textarea" | "select" | "checkbox",
    label: string,
    required: boolean,
    placeholder = "",
    opts: string[] = [],
  ) => ({ id: `field-${crypto.randomUUID()}`, type, props: { label, placeholder, required, options: opts } });

  return {
    name: l.formName,
    content: {
      version: 1 as const,
      fields: [
        field("select", l.fields.item, true, l.fields.itemPlaceholder, options),
        field("text", l.fields.date, true, l.fields.datePlaceholder),
        field("text", l.fields.departure, false, l.fields.departurePlaceholder),
        field("text", l.fields.people, true, l.fields.peoplePlaceholder),
        field("text", l.fields.name, true),
        field("text", l.fields.contact, true, l.fields.contactPlaceholder),
        field("email", l.fields.email, false),
        field("textarea", l.fields.notes, false, l.fields.notesPlaceholder),
        field("checkbox", l.fields.agree, true),
      ],
      settings: { submitLabel: l.send, successMessage: l.success },
    },
  };
}

export function buildPages(c: Content, lang: Locale, bookingFormId: number): SeedPage[] {
  const l = copy[lang];
  return [
    homePage(c, lang, l),
    cafePage(c, lang, l),
    stayPage(c, lang, l),
    tripsPage(c, lang, l),
    ...c.trips.map((trip) => tripPage(c, trip, lang, l)),
    explorePage(c, lang, l),
    ...c.stories.map((story) => storyPage(c, story, lang, l)),
    bookPage(c, lang, l, bookingFormId),
    ...[shopPage(c, lang, l)].filter((p): p is SeedPage => p !== null),
    contactPage(c, lang, l),
    policyPage(c, "privacy", lang, l),
    policyPage(c, "bookingPolicy", lang, l),
    navbar(c, lang, l),
    footer(c, lang, l),
  ];
}
