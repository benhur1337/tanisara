# tanisaraCafe · ธนิสราฟาร์ม

A mobile-first, bilingual (Thai first, full English) website for the café, camping, homestay and guided local trips in Lamphayaklang, Muak Lek, Saraburi. It is built from the website brief prepared for Khun Thanon.

**Status: private draft.** Prices, photos, menu, capacity, facilities and some Thai place-name spellings are sample or draft content awaiting the owner's confirmation (see [Before launch](#before-launch)). The draft banner and `noindex` are on.

## Pages

| Route | What it is |
| --- | --- |
| `/th`, `/en` | Home: valley photo, two routes (Visit tanisaraCafe / Explore Lamphayaklang), Café / Stay / Guided trips cards, Book |
| `/[lang]/cafe` | Menu, opening hours, photos, directions, map and contact, with links to Stay and Trips |
| `/[lang]/stay` | One page with separate Camping (`#camping`) and Homestay (`#homestay`) sections, each with a preselected booking link |
| `/[lang]/trips`, `/[lang]/trips/[slug]` | Trip cards and detail pages: price, minimum group, inclusions, meeting point, duration, season notes and dated route updates |
| `/[lang]/explore`, `/[lang]/explore/[slug]` | Lamphayaklang Country stories, seasonal updates and visitor info, linked to related trips |
| `/[lang]/book` | Booking request: Camping, Homestay or Trip A/B/C (preselected with `?item=`), optional availability calendar |
| `/[lang]/shop` | Shop: hidden, "coming soon", or a product preview (no checkout yet) |
| `/[lang]/contact` | Click-to-call, email, Facebook (Lamphayaklang Country first, café page second), hours, map |
| `/[lang]/privacy`, `/[lang]/booking-policy` | Policies linked from the footer |
| `/admin` | Content editor (Decap CMS) |

Visiting a path without a language (for example `/stay`) redirects to the Thai version. The language switch in the header keeps you on the same page, and keeps a preselected booking.

## Running it

Requires Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. In development, booking requests are printed in the terminal instead of being emailed.

```bash
npm run build && npm start
```

## Booking requests

The form posts to `/api/booking`. The handler validates the request again on the server, then emails it to the booking inbox. The email is bilingual and includes all the details; its Reply-To is the guest's address when they gave an email. The guest sees a bilingual acknowledgement that confirmation will follow. Khun Thanon confirms availability and any payment or deposit directly.

Copy `.env.example` to `.env.local` (or set the same variables in the hosting dashboard) and fill in the SMTP account and `BOOKING_TO`. With Gmail, use an App Password. In production, if email is not configured or sending fails, the guest is shown an error with the phone number. A request is never silently dropped.

Group sizes below a trip's minimum are accepted, and the email marks them as below the minimum, because the brief asks to invite smaller groups to enquire.

## Editing content

All content is JSON in [`content/`](content), and every text field has a `th` and an `en` value:

- `settings.json`: names, phone, email, opening hours, map pin, social links (LINE / Messenger appear only when filled in), shop mode (`hidden`, `coming-soon`, `preview`), availability calendar on/off, draft banner, `noindex`
- `home.json`, `cafe.json`, `menu.json`
- `stay/camping.json`, `stay/homestay.json`: photos, capacity (number of pitches or rooms), facilities, rates (leave `amount` empty until confirmed), arrival and departure times
- `trips/*.json`: one file per trip, including dated route notices (waterfall flow, access)
- `stories/*.json`: Explore Lamphayaklang posts, with `relatedTrips`
- `products/*.json`: shop items with stock status and fulfilment (`collect`, `delivery`, `both`)
- `availability.json`: owner-maintained limited or unavailable dates, kept separately for camping, homestay and trips
- `pages/*.json`: privacy and booking policies

Trips, stories, products, menu items and route notices each have a `published` switch.

### Content editor login (`/admin`)

`/admin` runs [Decap CMS](https://decapcms.org) with Thai and English boxes for every field. Changes go through a Draft, In review, Ready workflow before they are published. Publishing commits to this repository, and the host then rebuilds the site.

- **Locally:** run `npx decap-server` alongside `npm run dev`, then open http://localhost:3000/admin.
- **On the live site:** Decap needs a GitHub OAuth app and a small OAuth proxy (for example a Netlify site with GitHub auth, or a Cloudflare Worker such as `decap-proxy`). Set its URL as `base_url` in [`public/admin/config.yml`](public/admin/config.yml). Khun Thanon's GitHub account needs write access to the repository. The `branch` setting there is `main`.

### Photos

Photos uploaded through the editor go to `public/images/uploads`. JPEG and WebP photos are resized and compressed automatically (AVIF/WebP) by `next/image`. Every photo has a Thai and an English description, used as alt text. The illustrations in `public/images/placeholders` stand in until real photos are supplied.

## Design

The draft palette comes from the valley itself: mist `#eef1ec`, valley green `#1f3b2d`, peacock teal `#0e6e73` (used only for actions), rice-straw `#e2b93b` (limited availability) and laterite `#9a3b1f` (unavailable and route notices). Headings use Mitr and body text uses Anuphan, both with full Thai support. The recurring device is the outline of the limestone hills, which cuts the bottom of the hero photo and the top of the footer. The logo is a text wordmark until a logo is confirmed. Palette and logo are to be confirmed with Khun Thanon.

## Tech

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4 and TypeScript. Pages are prerendered for both languages; `/[lang]/book` streams the preselected form. Email is sent with Nodemailer. Each language has its own titles, descriptions, and `hreflang` alternates, and there is a sitemap at `/sitemap.xml`.

## Before launch

From the brief's owner decisions, still open:

- [ ] Final bilingual naming, logo, palette, approved photos, menu and prices
- [ ] Thai spellings of the trip places: น้ำตกซับไทร, ภูวินแคมป์, ผาสายงาม
- [ ] Verified map pin: set `map.lat`/`map.lng` in `settings.json` and `map.verified: true`
- [ ] Booking inbox and public contact details; whether LINE or Messenger should be a prominent action
- [ ] Camping and homestay rates, room occupancy, number of pitches, facilities, arrival and departure times, booking and cancellation terms (then update `pages/booking-policy.json`)
- [ ] Trip prices, meeting points, duration, departure times, maximum group size, suitability
- [ ] Whether to keep the owner-managed availability calendar (`showAvailability`)
- [ ] Shop at launch: `hidden` or `coming-soon` (currently `preview`)
- [ ] Domain and hosting; set `NEXT_PUBLIC_SITE_URL`, SMTP variables, and the CMS OAuth proxy
- [ ] At launch: turn off `draftBanner` and `noindex`, remove the sample stories, products and availability
- [ ] Test a homestay, a camping and a guided-trip request end to end in both languages, plus the map and call links, on a phone
