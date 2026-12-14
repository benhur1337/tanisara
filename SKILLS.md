# tanisara (PapaCMS) — Agent Skills

This repo is the tanisaraCafe · ธนิสราฟาร์ม site, built on
[`papacms-core`](https://github.com/benhur1337/papacms-core) and
[`papacms-auth`](https://github.com/benhur1337/papacms-auth), following the
[`papa-cms`](https://github.com/benhur1337/papa-cms) app pattern. The content
schema, Drizzle tables and block renderer come from `papacms-core`; session
auth comes from `papacms-auth`. What lives here is the admin UI, the site
chrome, the design system, and this site's bilingual content.

PapaCMS is **agent-first**: pages are JSON documents (a tree of typed blocks)
in Postgres. A human can edit them at `/admin`, but the expected workflow is
that an agent designs the page as a `PageDocument` and seeds it. **Read
`node_modules/papacms-core/SKILLS.md`** for the block schema and normalizers;
everything below is specific to this project.

## Workflow

1. Change the seed content (`seed/content/*.json`, bilingual `{ th, en }`)
   or the page designs (`seed/pages.ts`, built with `seed/blocks.ts`).
2. `npm run seed`. It upserts every page by slug and the booking forms by
   name (form ids, and so their submissions, are kept). It fails loudly if a
   document doesn't survive `normalizePageDocument`.
3. The pages are live. There are no route files to add.

**Re-seeding overwrites edits made in `/admin`** to the same slugs. Once
the owner has started editing in the dashboard, change single pages with a
one-off script (copy the upsert from `seed/run.ts`) rather than running the
full seed.

## Routing and languages

`src/app/(site)/[[...slug]]/page.tsx` resolves any path against the `pages`
table. The site is Thai first with a full English copy, and each language
is just a set of slugs:

| Thai | English |
| --- | --- |
| `/th`, `/th/cafe`, `/th/stay`, `/th/trips`, `/th/trips/<trip>`, `/th/explore`, `/th/explore/<story>`, `/th/book`, `/th/shop`, `/th/contact`, `/th/privacy`, `/th/booking-policy` | the same under `/en` |

- `/` redirects to `/th` (`src/proxy.ts`). A path with no language (`/stay`)
  redirects to its Thai page if one exists.
- The header's language chip swaps the first segment (`/th/stay` ↔
  `/en/stay`). Give every page a counterpart in the other language, with the
  same path after the language.
- `<html lang>`, the nav and the footer follow the path's language
  (`localeFromPath` in `src/lib/i18n.ts`, via the `x-pathname` header).
- Metadata: the page row's `title`, the first paragraph as description, and
  `hreflang` alternates when the counterpart exists. `/sitemap.xml` lists
  every `/th` and `/en` page.

## Chrome (header and footer): agent-managed

Chrome documents are rows with reserved slugs, one per language. Every slug
starting with `/__` is never routed and never listed in the dashboard.

| Slug | Used as | Component |
| --- | --- | --- |
| `/__navbar`, `/__navbar-en` | **links only**: each `button` (in order) becomes a nav link. The link to `/<lang>/book` becomes the graphite header button. | `src/components/site-header.tsx` |
| `/__footer`, `/__footer-en` | **rendered as blocks** inside the paper footer shell | `src/components/site-footer.tsx` |

The wordmark, language chip, sticky shell and mobile sheet are in the header
component. The interface strings that aren't page content (menu, skip link,
404) are in `ui` in `src/lib/i18n.ts`.

## Design system

The site combines two references: **MUJI**, with one neutral grotesque at weight 400/700 only,
warm graphite ink, a single brand red, square chrome with pill chips, and two columns on
phones; and **Aesop**, with a cream paper canvas, ink as the hairline, a graphite primary
button, warm-taupe bands, and exactly one humanist serif per page. Photography carries the
warmth. There are no shadows, no gradients and no rounded cards.

Tokens (`seed/blocks.ts` → `color`, mirrored in `src/app/globals.css`):

| Token | Hex | Use |
| --- | --- | --- |
| canvas | `#fffef2` | page paper, footer |
| taupe | `#f7ecdd` | alternate bands |
| panel | `#242424` | graphite panel (the booking call-out) |
| ink | `#3c3c43` | body text, outlined cards, primary button |
| deep | `#1d1d1f` | headings, prices, hover |
| mid | `#666666` | captions and meta |
| hairline | `#c4c4c6` | rules, chips |
| mark | `#7f0019` | the only colour: wordmark, notices, "sold out". Never a button fill. |

Type: `Helvetica, Arial` for Latin, Noto Sans Thai for Thai, at 400 and 700
only. The scale (`type` in `seed/blocks.ts`) is display 37.44px, h2 20px,
h3 18px, title 14.4px, body 16px, small 14px, caption 12px. Corners are 0
everywhere. Photos use 2px. Chips are 9999px.

### Recipes (block props → CSS)

Blocks only carry inline styles, so `globals.css` adds what they can't
express, keyed on prop values. Anyone using the visual editor gets the same
result by choosing these values:

| To get | Set |
| --- | --- |
| The display serif (one per page, the page title) | a heading with `fontWeight: "400"` |
| A taupe band / graphite panel | a container or section with `borderColor: "#f7ecdd"` / `"#242424"` and `borderWidth: "0rem"` |
| An underlined text link | a button with `backgroundColor` `#fffef2` (or `#f7ecdd` on a taupe band) and `borderWidth: "0rem"` |
| A chip or badge | any block with `borderRadius: "9999px"` (compact, as wide as its label) |
| A boxed notice | a paragraph with `borderWidth: "1px"` (red: `borderColor`/`color` `#7f0019`) |
| A hairline above a group | a column with `borderWidth: "1px 0px 0px 0px"` |
| A centred 1170px measure | a container with `width: "min(100% - 40px, 1170px)"`, `margin: "0px auto"` |
| Two-up on phones | a row with four or more children (fewer children stack to one column) |

Text in paragraphs keeps its line breaks (`white-space: pre-line`).

`seed/blocks.ts` wraps all of these: `band`, `row`, `column`, `ruled`,
`card`, `display`, `heading`, `text`, `caption`, `chip`, `notice`,
`primary`, `secondary`, `onPanel`, `link`, `photo`, `gallery`, `form`. Use
them rather than hand-writing props.

### Page pattern

Every page follows the same pattern:

1. A header band: a chip, the display-serif title, and an intro.
2. Bands of tiles (photo, chip, h3, small text, price, text link), on the
   canvas or alternating with taupe.
3. One graphite action: booking.

Use `tileRows()` to lay out a catalogue. It pads short rows, so a single
tile isn't stretched to full width.

## Forms (booking)

The booking forms are `FormDocument`s named "คำขอจอง (ไทย)" and "Booking
request (English)", referenced from `/th/book` and `/en/book`.
`submitForm` (`src/lib/form-actions.ts`):

- validates on the server: required fields, email format, select options
  and length, with errors in both languages;
- stores the submission in `form_submissions` (dashboard → Forms →
  submissions);
- emails the owner (`src/lib/mail.ts`, SMTP env vars), replying to the
  guest's email when they gave one.

A mail failure is logged and never loses the request.

## Database

`src/db/index.ts` uses Neon's HTTP driver for `*.neon.tech` URLs and
node-postgres for any other Postgres (local development). The tables are
defined in `papacms-core`. Migrations live in `drizzle/`:

```bash
npx drizzle-kit migrate
```

Use `migrate`, not `push`. If you upgrade `papacms-core` to a version that
changes the tables, run `npx drizzle-kit generate --name <what>` and then
`migrate`.

## Known limits

- The block types are fixed by `papacms-core`. There's no embed block, so
  the map is a "เปิดแผนที่ / Open map" button. There are no anchors or ids,
  so `?item=` preselection and the `#camping` links of the previous site
  are gone. There's no date field, so dates are text.
- Headings always render as `<h1>`, with size set by props.

## Key files

| Concept | Where |
| --- | --- |
| Public catch-all route | `src/app/(site)/[[...slug]]/page.tsx` |
| Site layout (chrome per language) | `src/app/(site)/layout.tsx` |
| Header / footer | `src/components/site-header.tsx`, `src/components/site-footer.tsx` |
| Theme and recipes | `src/app/globals.css` |
| Languages, chrome slugs, UI strings | `src/lib/i18n.ts` |
| Page/form/settings server actions | `src/lib/actions.ts`, `src/lib/form-actions.ts`, `src/lib/settings-actions.ts` |
| Admin (dashboard, editor, form builder, login) | `src/app/admin/*`, `src/components/*` (from papa-cms) |
| Auth wiring | `src/lib/session.ts`, `src/lib/auth.ts`, `src/proxy.ts` |
| Seed content / designs / runner | `seed/content/`, `seed/pages.ts` + `seed/blocks.ts`, `seed/run.ts` |
