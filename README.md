# DeLand Tennis Club — website

Phase 1 demo of the new [delandtennis.com](https://www.delandtennis.com): a
static, mobile-first Next.js site for a small tennis club in DeLand, FL.
No database, no auth. See `CLAUDE.md` for the phase plan and architecture rules.

## Run it locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Before opening a PR, both of these must pass clean:

```bash
npm run build      # production build, also type-checks
npm run lint       # eslint, zero warnings allowed
```

`npm run build && npm start` serves the production build locally.

When you touch type sizes or fonts, also run the type check against a fresh build:

```bash
npm run build && npm run check:type    # needs a browser once: npx playwright install chromium
```

It walks every route at 375px and fails if any visible text computes below
14px or if Fraunces (`font-display`) is used on anything but an h1, a section
h2 or a price figure. It also reports, per page, the share of characters under
16px (target: under 10%; add `-- --strict` to fail on it). See the header of
`scripts/check-type-floor.mjs` for options.

## Where things live

| Path            | What                                                                     |
| --------------- | ------------------------------------------------------------------------ |
| `app/`          | Routes (App Router). The public pages (`/`, `/services`, `/schedule`, `/tournaments`, `/contact`) are in the `(site)` route group, which gives them the header and footer; `/admin-preview` has its own frame. Plus sitemap, robots, icons and the Open Graph image |
| `components/`   | UI. Server components by default. The client components are `NavLinks`, `TournamentForm`, the admin preview (`components/admin-preview/`) and its overlay (`components/preview/`) |
| `data/`         | **All editable content**, as JSON, typed by `data/types.ts`              |
| `lib/content.ts`| The only place that reads `/data`. Pages call `getSite()`, `getSchedule()` and friends |
| `lib/notify.ts` | `notify(to, message, channel)`: the single exit for outbound messages. A silent stub in Phase 1 |
| `lib/phone.ts`  | E.164 normalization and display formatting for phone numbers             |
| `lib/format.ts` | Dates, times and prices. Timestamps are UTC in data, rendered in America/New_York |

## Editing content

Everything the club might want to change is in `/data`:

- `site.json`: name, tagline, phone, email, address, hours (or `hoursLabel`
  for a club that is open by appointment), social links, owner bio, hero copy,
  facility amenities, membership notes and benefits, the schedule's season
  and notes, and the area map's pin and labels (`areaMap`, see "The area map")
- `services.json`: the Services page. Each service shows whichever of these
  it carries: paragraphs, a short table of `options` (age groups, the things
  on offer), a list of `includes`, and its prices
- `pricing.json`: prices, including the ACE PASS (`featured: true`). Items in
  the `membership` category are the membership rates: one item per plan and
  term (`name` "Single", `unit` "3 months"), which the site folds into one
  table (`lib/pricing.ts`)
- `schedule.json`: weekly schedule rows (day, start, optional end, activity,
  court, notes)
- `posts.json`: the "Latest" section on the home page (three sample posts)
- `tournaments.json`: upcoming events the application form offers

Conventions:

- Phone numbers are stored in E.164 (`+13868379123`) and formatted for display in code.
- Schedule times are 24-hour wall-clock strings (`"08:00"`) in the club's time zone.
- Post timestamps are ISO 8601 in UTC; tournament dates are `YYYY-MM-DD`.
- Any object may carry a `todo` field written as `TODO(fred): …`. It is a review
  note for the owner, is never rendered, and should be deleted once confirmed.
- `lib/content.ts` validates the JSON when the app starts or builds, so a bad
  day name, time or pricing reference fails the build with a readable message.

Photos are stand-ins for now: the `Placeholder` component draws a court in the
club's colours, and each image's `alt` text in the data describes the photo to
take later. The drawing is decoration, so it is hidden from screen readers and
nothing on the page says a photo is missing. Pass `note` to label a slot while
reviewing a page.

## The area map

The map on the Contact page is a drawing, `public/map.svg`, with the road and
place names laid over it as text (`components/AreaMap.tsx`). It is not an
embedded Google map: it loads with the page, never traps a finger that is
scrolling, and asks nothing of a third party. The whole map links to Google
Maps.

`scripts/make-map.mjs` draws it from [Overture Maps](https://overturemaps.org)
data, which is built on OpenStreetMap. To make one for another club:

```bash
pip install overturemaps
for t in segment building land_use land water infrastructure; do
  overturemaps download --bbox=WEST,SOUTH,EAST,NORTH -f geojson --type=$t -o mapdata/$t.geojson
done
node scripts/make-map.mjs --data mapdata --center LON,LAT --width 1150 --names
```

The script prints the image size, where the club sits, and where each named
road runs. Copy the pin into `areaMap` in `data/site.json` and add a label for
each name worth showing: `x` and `y` are percentages of the image, `rotate`
turns a road name along its road, and `wideOnly` keeps a name off the small
map a phone gets. Keep `credit`: the data's licence (ODbL) asks for it. A club
with no `areaMap` gets the address and the map links without a picture.

This club's map is centred on -81.29684428,28.98839895 with
`--width 1150 --shift -60,-70 --service-near 60`.

## Brand

- `public/logo.png` is the club's own logo (transparent background), used in
  the header, footer and Open Graph image via `public/logo-og.png` — a
  smaller copy kept alongside it purely so the Open Graph route doesn't
  inline a full-resolution PNG. Both are generated from the same source;
  regenerate `logo-og.png` (resize to ~300px, keep the transparency) if the
  logo is ever replaced.
- `app/icon.svg` is a tennis-ball favicon, separate from the logo.
- Colors live in `app/globals.css` under `@theme`, derived from the club's
  own site (sage/aqua backgrounds, dark blue-gray structure, a lime accent,
  pale green/cream highlights, one dark red for a single heading and the
  tournament form's error text). The palette table and every contrast check
  are in the PR that introduced it — start there before adding a new color.
- Type: the audience is older adults reading phones outdoors. DM Sans does
  the work; Fraunces (`font-display`) is only for h1, section h2s and price
  figures. Nothing renders below 14px, informational text (price units, dates,
  schedule times and notes, hints, the footer) is 16px or more, and the header
  nav is 15px. `npm run check:type` enforces it.

## Deploying to Vercel

1. Import the repository in Vercel. The Next.js preset is detected automatically; no build settings are needed.
2. No environment variables are needed on Vercel. The site reads its own
   address from `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets, and uses it
   for Open Graph URLs, the sitemap and robots.txt. Set `NEXT_PUBLIC_SITE_URL`
   only on another host, or to override that (see `.env.example`).
3. Every push to a branch gets a preview URL; `main` deploys to production.
   Preview URLs sit behind a Vercel login, so share the production URL.
4. Search engines are told "noindex" until the production address is the
   club's own domain (`url` in `data/site.json`). Nothing needs switching at
   launch; see `lib/site-url.ts`.

The Hobby plan is fine for the Phase 1 preview. There are no secrets in Phase 1;
`.env.example` lists every variable the app reads.

## Admin preview

`/admin-preview` is a UI-only mockup of the Phase 2 admin: schedule, pricing
and tournament applications. The footer links to it as "Site admin
(preview)"; it is not in the menu, is not indexed, and is connected to
nothing. There is no login, no database, and nothing is sent anywhere.
Removing a row asks first and can be undone.

To show what editing will feel like, schedule and pricing edits made there
are kept in the browser tab (`lib/preview-edits.ts`, in `sessionStorage`) and
laid over the site's own data on the public pages by the `Live…` components
in `components/preview/live.tsx`. Only that tab sees them, and a bar on the
public pages says so. Closing the tab or pressing "Discard edits" brings the
site's own data back, and a deploy that changes the data makes older edits
lapse.

## Roadmap

Phase 2 swaps the JSON files for Postgres via Prisma behind the same accessors
in `lib/content.ts`, adds an owner login and a phone-friendly admin, and pulls
the "Latest" section from Instagram. Phase 3 adds member court booking with
SMS one-time codes. Page components are written so neither phase needs to
touch them, with one exception: the admin preview's overlay goes when the
real admin arrives. Each `<LiveX>` on a page goes back to its plain `<X>`,
and `components/preview/`, `lib/preview-edits.ts`,
`lib/preview-edits-context.tsx` and the provider in `app/layout.tsx` are
deleted.
