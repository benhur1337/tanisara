# tanisaraCafe · ธนิสราฟาร์ม

A mobile-first, bilingual (Thai first, full English) website for the café, camping, homestay and guided local trips in Lamphayaklang, Muak Lek, Saraburi. It is built from the website brief prepared for Khun Thanon.

**Status: private draft.** Prices, photos, menu, capacity, facilities and some Thai place-name spellings are sample or draft content awaiting the owner's confirmation (see [Before launch](#before-launch)). Search engines are kept out (`SITE_NOINDEX`) until launch.

## How it works

The site runs on [PapaCMS](https://github.com/benhur1337/papa-cms), a lightweight, agent-first CMS. Every page is a JSON document (a tree of blocks) stored in Postgres and rendered by one catch-all route. There are no route files per page. Pages can be changed two ways:

- **In the admin** at `/admin`: a drag-and-drop page editor, a form builder, booking submissions, and the logo.
- **By an agent**, which designs pages as documents and seeds them. See [`SKILLS.md`](SKILLS.md).

The site is Thai first with a full English copy. Every page exists twice, under `/th/...` and `/en/...`, and the language chip in the header switches between them. `/` opens `/th`.

| Page | Slugs |
| --- | --- |
| Home | `/th`, `/en` |
| Café: menu, hours, directions, contact | `/[lang]/cafe` |
| Stay: camping and homestay | `/[lang]/stay` |
| Guided trips and trip details, with route notices | `/[lang]/trips`, `/[lang]/trips/<trip>` |
| Explore Lamphayaklang: stories, updates, visitor info | `/[lang]/explore`, `/[lang]/explore/<story>` |
| Booking request form | `/[lang]/book` |
| Shop preview, contact, policies | `/[lang]/shop`, `/[lang]/contact`, `/[lang]/privacy`, `/[lang]/booking-policy` |
| Content editor | `/admin` |

## Running it

You need Node.js 20 or newer and a Postgres database. In production that's a free [Neon](https://neon.tech) project; locally, any Postgres works.

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `DATABASE_URL`, `PAPACMS_USERNAME`, `PAPACMS_PASSWORD` and `SESSION_SECRET` in `.env`. Then create the tables:

```bash
npx drizzle-kit migrate
```

Load the site's pages, header, footer and booking forms in both languages:

```bash
npm run seed
```

Start the site:

```bash
npm run dev
```

Open http://localhost:3000 for the site, and http://localhost:3000/admin to sign in.

`npm run seed` rebuilds pages from [`seed/content`](seed/content). It **overwrites** pages with the same slugs, so after launch only re-seed deliberately.

## Editing content (`/admin`)

- **Pages.** Click a page in the dashboard to open the visual editor. You can edit text, swap photos (with `UPLOADTHING_TOKEN` set), and add or move blocks. Each language is its own page, so change both `/th/...` and `/en/...`.
- **Booking requests.** Dashboard → Forms → the submission count opens every request. Each request is also emailed to `BOOKING_TO` if SMTP is set up.
- **Logo.** Dashboard → Branding.
- **Header and footer.** These aren't editable in the admin. Describe the change to the agent (see `SKILLS.md`).

To make new pages match the design, use the recipes in `SKILLS.md`. For example, a heading at weight 400 becomes the serif title, and a button on the page colour with no border becomes a text link.

## Booking requests

The booking page uses a CMS form, one in Thai and one in English. The server checks required fields, the email format and the menu choices. Each request is **saved to the database first**, so it is never lost, and then emailed to the booking inbox with Reply-To set to the guest's email. Without SMTP, requests are still saved and appear in the dashboard. Khun Thanon confirms availability and any payment or deposit directly.

## Design

The look comes from two references, MUJI and Aesop:

- **The page.** A butter canvas (`#fffbec`) with dark-brown ink (`#33260f`). The hero and every page header are sun-yellow bands (`#f4cb00`), the booking call-out is orange (`#ec9701`), and alternate bands are a pale tint (`#fff1c2`).
- **Type.** One neutral grotesque (Helvetica/Arial, with Noto Sans Thai) at weight 400 and 700 only. Each page title is the single serif moment (Optima, with Noto Serif Thai).
- **Colour.** The owner's palette: olive `#a0a401`, sun `#f4cb00`, marigold `#f3b502`, orange `#ec9701` and brown `#905301`. Brown is for buttons, notices and "sold out". Olive marks the wordmark and the active nav link. Yellow and orange are only used as backgrounds, never as text.
- **Shapes.** Square buttons and fields, photos at 2px corners, pill chips. Hairlines instead of shadows.
- **Footer.** Light, never inverted.
- **Phones.** Product rows of four stay two-up.

Tokens and recipes are in [`SKILLS.md`](SKILLS.md) and [`src/app/globals.css`](src/app/globals.css). The text wordmark is to be confirmed with Khun Thanon.

## Tech

- Next.js 16 (App Router), React 19, Tailwind CSS 4 and TypeScript.
- `papacms-core` for the content schema, tables and renderer; `papacms-auth` for the admin session.
- Drizzle ORM on Postgres: Neon over HTTP in production, node-postgres locally.
- UploadThing for media and Nodemailer for booking emails.

Pages render per request from the database. Each language has its own titles, descriptions and `hreflang` alternates, and the sitemap at `/sitemap.xml` is built from the pages table.

## Deploy

On Vercel, import the repository and set the variables from `.env.example`: `DATABASE_URL`, `PAPACMS_USERNAME`, `PAPACMS_PASSWORD`, `SESSION_SECRET`, `UPLOADTHING_TOKEN`, `NEXT_PUBLIC_SITE_URL`, `SITE_NOINDEX`, and the SMTP/`BOOKING_*` variables. Run the migration and the seed against the production database once.

## Before launch

From the brief's owner decisions, still open:

- [ ] Final bilingual naming, logo, palette, approved photos, menu and prices
- [ ] Thai spellings of the trip places: น้ำตกซับไทร, ภูวินแคมป์, ผาสายงาม
- [ ] Verified map pin: set `map.lat`/`map.lng` in `seed/content/settings.json` and `map.verified: true`, then re-seed (or edit the map buttons in `/admin`)
- [ ] Booking inbox and public contact details; whether LINE or Messenger should be a prominent action
- [ ] Camping and homestay rates, room occupancy, number of pitches, facilities, arrival and departure times, booking and cancellation terms (then update `pages/booking-policy.json`)
- [ ] Trip prices, meeting points, duration, departure times, maximum group size, suitability
- [ ] Shop at launch: `hidden` or `coming-soon` (currently `preview`)
- [ ] Domain and hosting: a Neon database, `NEXT_PUBLIC_SITE_URL`, admin login, UploadThing and SMTP variables
- [ ] At launch: set `SITE_NOINDEX=false`, remove the sample stories, products and notices
- [ ] Test a homestay, a camping and a guided-trip request end to end in both languages, plus the map and call links, on a phone
