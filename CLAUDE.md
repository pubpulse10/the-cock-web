# The Cock website: Claude Code context

> **Where the code lives:** Code lives at `C:\Users\steve\Code\the-cock-web` on Steve's laptop, not in OneDrive. GitHub is the only other copy.

The website for **The Cock**, a real ale freehouse at 28 Norwich Street,
Dereham, Norfolk (`https://www.the-cock.co.uk`). Being rebuilt from Wix as a
static Astro site for Cloudflare Pages, on the same pattern as the owner's
other site, `glendowerbb-web` (read that project's CLAUDE.md for the go-live
and DNS lessons). The owner is Steve.

**Claude Code makes every change. The owner does not run git commands.**
Explain what changed in plain English.

## Status (update this as it changes)

- **LIVE since 2026-12-08 at https://www.the-cock.co.uk** (owner said "go
  live"). What was changed: (1) the build became the live build
  (`src/data/site.json` `"live": true`, commit 0f92265; no Cloudflare
  environment variable is used); (2) the owner added `www.the-cock.co.uk` as a
  custom domain on the Pages project (CNAME setup, NOT a DNS transfer);
  (3) in Wix's DNS manager the `www` CNAME was changed from `cdn3.wixdns.net`
  to `the-cock-web.pages.dev`. That is the ONLY DNS record changed.
  **Roll back** = put that CNAME back to `cdn3.wixdns.net` (TTL 1 hour); the
  Wix site is still published.
- Checked on the live address that day: all 12 pages, sitemap and robots 200;
  no noindex header or meta; canonicals on www; every `_redirects` rule 301s
  to the right page; `/about-us/` 308s; unknown URLs 404; http and the bare
  domain 301 to https://www (the bare domain is still answered by Wix's A
  records); Cloudflare certificate issued (to 8 March 2027, auto-renews); MX
  still Google. PageSpeed mobile home page on staging: 100 / 100 / 100.
  The staging address https://the-cock-web.pages.dev stays up, noindexed.
- Wix DNS zone as seen 2026-12-08 (owner's screenshot + public lookup):
  A `@` 185.230.63.107 / .186 / .171 (Wix; gives the bare-domain redirect);
  CNAME `_dmarc` -> `_dmarc.wixemails.com`; CNAME `s1._domainkey`,
  `s2._domainkey`, `sel1._domainkey`, `sg` (Wix email, values truncated in the
  screenshot); CNAME `www` (changed, above); MX Google aspmx set; TXT SPF
  `v=spf1 include:_spf.google.com ~all` and a google-site-verification. The
  screenshot stopped at the CNAME section: get the rest before moving DNS.
- **Wix must NOT be cancelled or downgraded yet**: it still hosts the DNS and
  the bare-domain redirect. Next job: move DNS off Wix (as planned for
  Glendower), then Wix can go. The owner has not given the Wix renewal date.
- This PC's IPv6 drops about one connection in five to ANY Cloudflare site
  (measured against this site, staging and glendowerbb.com; IPv4 is clean).
  When testing with curl from here, use `-4`.
- The owner will correct three old diary entries himself in DiaryPulse
  (Reignite 18 Dec 2026, Cold Sweat 28 Feb 2027, Back Porch 6 Mar 2027).
- **Code:** private GitHub repo **`pubpulse10/the-cock-web`**, branch `main`
  (commit straight to main). Cloudflare Pages project `the-cock-web`,
  Git-connected (the owner created it in his own browser via Create
  application > From Git repository > "Continue to Pages"; the default route
  there now makes a Worker, which is wrong for this site). Production branch
  `main`, build `npm run build`, output `dist`, preset None, no environment
  variables, so every build is a noindex staging build. Every push redeploys.
- **Checked on staging on 2026-12-07:** all 12 pages plus sitemap and robots
  return 200; `/about-us/` 308s to `/about-us`; all 20 old-URL tests 301 to
  the right page; unknown URLs 404; the noindex header and meta tag are
  present; `/events` carries 23 Event entries. Not yet done on staging:
  PageSpeed, and a look on a real phone.
- This PC cannot reach the Cloudflare dashboard from Claude's browser pane or
  through `wrangler` (API calls fail), and there is no `gh` CLI. Dashboard and
  GitHub-website steps are done by the owner in his own Chrome with
  click-by-click instructions; `git push` and `curl` to pages.dev work.
- Checked locally on 2026-12-07 with Cloudflare's emulator
  (`npx wrangler pages dev dist`): all 12 pages plus sitemap and robots
  return 200 with no redirect; `/about-us/` 308s to `/about-us`; every rule
  in `_redirects` returns 301 to the right page; unknown URLs 404; the
  staging noindex header is present. `npm run check:links` passes.
- **DNS for the-cock.co.uk is hosted at Wix** (`ns12/ns13.wixdns.net`) and
  email is Google (`aspmx.l.google.com`). Same trap as Glendower: Wix must
  NOT be cancelled until DNS has been moved off it. Never touch MX records.

## Why the site is being rebuilt

1. Wix costs too much.
2. "Hidden" Wix pages were still in the sitemap and open to Google
   (a 2024 "we're retiring" letter, 2023 one-off events, an empty page).
3. The events diary and home slider were a third-party iframe and poster
   images: Google could read no event names or dates.
4. Wix loaded 126 files (97 scripts) for a 170-word home page.

## Pages: these 12 are the whole site (owner agreed 2026-12-07)

`/`, `/about-us`, `/ourfood`, `/events`, `/live-music`,
`/roosters-events-room`, `/stay`, `/rewards`, `/job-opportunities`,
`/contact`, `/terms` (footer link only), and `/past-events` (the events
archive, linked from `/events`; added when the owner asked to keep old events).

- URLs are kept exactly as they were on Wix: no trailing slash, no `.html`.
  `astro.config.mjs` sets `build.format: 'file'` and `trailingSlash: 'never'`.
  Do not change those two settings.
- **The owner said no to:** a free-beer page, gift vouchers, a festivals page,
  the "opportunity" (retirement letter) page, and any tickets page or online
  sales. Do not add them back.
- `/rewards` is the Cock Rewards page: the loyalty card runs on PerkPulse
  (`REWARDS_JOIN_URL` in `src/consts.ts`).
- The old gallery is now a section of `/about-us`; the old `/your-event`
  enquiry page is the bottom of `/roosters-events-room`.

## Redirects (`public/_redirects`)

Every retired Wix address 301s to its nearest live page. The table is the
file itself. If a page is ever removed, add a 301 for it.

## Events: one list feeds everything

- **`src/data/events.json` is the single list.** Each entry: `title`, `date`
  (YYYY-MM-DD), optional `start`/`end` (24h HH:MM), `category`, `poster`
  (a file in `src/assets/photos/events/`), `blurb`, `booking` (plain text on
  how to book; there are no online ticket sales).
- It feeds the `/events` page, the home page "Coming up" slider, and the
  `Event` structured data Google reads (`src/lib/events.ts`).
- **Events drop off by themselves** the day after they happen: the build
  leaves past events out, and a small script in `Base.astro` removes any that
  have passed since the last build. When nothing is upcoming, both pages show
  the regular fixtures instead (live music most Sundays, Wednesday fortnightly quiz).
- To add an event BY HAND (the old route; new events now come from DiaryPulse,
  see below): put the poster in `src/assets/photos/events/`, add an entry
  to `events.json` (and the poster's alt text to `photos.json` is NOT needed:
  event posters get their alt text from the title), build, deploy.
- **The whole Wix diary was imported on 2026-12-07** from the owner's export
  (`data-source/wix-events.csv`, 349 events, March 2023 to December 2027) by
  `scripts/import-events.mjs`. Do not run that script again once events are
  being added to `events.json` by hand: it rebuilds the file from the CSV.
- **The owner wants the old events kept.** Past events are never deleted from
  `events.json`; they move by themselves from `/events` to **`/past-events`**,
  a text-only archive grouped by year (no posters).
- Posters were downloaded only for events still to come.
- **`/events` is a compact diary** (owner found the big-card version "too big
  and clunky", 2026-12-07): one row per event grouped by month, with a date
  badge, a small poster, title, time, and the description folded behind
  "More". Tapping the poster opens it full size. `EventCard.astro` is now used
  only by the home slider.
- **Posters: 1920 x 1005 landscape** is the owner's standard. The poster frame
  on `/events` is that exact shape; other shapes are fitted inside it on black
  (never cropped), so an off-size poster still works but shows black bars.
- Events have optional `endDate` (multi-day, e.g. beer festivals) and `link`.
- Oddities left exactly as the owner's diary had them (flagged to him
  2026-12-07): The Rogue Crows on 12 December 2026 mentions the Easter Beer
  Festival; Reignite on 18 December 2026 mentions a bank holiday weekend;
  Cold Sweat on 28 February 2027 is timed 12 noon to 1pm; Back Porch on
  6 March 2027 runs to 7 March but is described as an afternoon.
- **New events come from DiaryPulse (built 2026-12-07).** The owner adds a
  pub event in DiaryPulse, ticks "Show this event on our website" and adds a
  poster. `scripts/sync-events.mjs` runs before every build (`prebuild` and
  `predev`), reads `<widgetUrl>/events.json`, downloads posters for events
  still to come as `src/assets/photos/events/dp-*`, and writes
  `src/data/events-feed.json`. Both are generated and git-ignored.
  `src/lib/events.ts` merges the feed with `events.json`. A DiaryPulse event
  replaces an old one on the same date when the titles match (one inside the
  other, or sharing a telling word such as "quiz") and KEEPS whatever it leaves
  blank from the old one (description, times, link, poster). So the owner can
  tick "Show on website" on an entry just to swap a poster. `events.json` is
  now the frozen Wix import: only Claude edits it.
- The DiaryPulse address lives in ONE place, `src/data/diarypulse.json`
  (`widgetUrl` = the "Direct link" from DiaryPulse > Settings > Enquiry
  widget). It drives both the Roosters enquiry form and the events feed.
  Set 2026-12-07 to The Cock's own link; the feed had no published events
  that day (nothing ticked in DiaryPulse yet).
- If the feed cannot be read, a Cloudflare build fails on purpose (the live
  site keeps its events); a local build warns and uses the last copy.
- The site only changes when it rebuilds. DiaryPulse triggers that through a
  Cloudflare Pages deploy hook saved in DiaryPulse > Settings > Enquiry widget
  > Website rebuild link. Created and saved 2026-12-07; proven end to end with
  a test event the same day.

## Forms

A static site has nowhere to post a form, so:

- **Roosters Room enquiry**: DiaryPulse's public enquiry widget in an iframe.
  **`DIARYPULSE_WIDGET_URL` in `src/consts.ts` is empty**: paste the "Direct
  link" from DiaryPulse > Settings > Enquiry widget. Until then the page shows
  email and phone buttons. The widget posts its height as
  `{ ppEnquiryHeight }`, which the page uses to size the frame.
- **Job application form** (added 2026-12-08, owner asked for the old Wix
  form back): on `/job-opportunities`, posts to the Pages Function
  `functions/api/apply.js`, which emails the application (CV attached, up to
  5 MB) to `enquire@the-cock.co.uk` through Brevo. Nothing is stored. Sent
  FROM `info@pubpulse.co.uk` (the domain Brevo has authenticated) with the
  applicant as Reply-To. **Needs the secret `BREVO_API_KEY` in the Pages
  project (Production), set by the owner, never in the repo or chat**; without
  it the form says "not switched on yet, please email us" and the email link
  below it still works. Spam: hidden box, 3-second minimum, same-site check;
  no CAPTCHA. Date of birth (required) and gender (optional, Male/Female) are
  on the form as they were on Wix: the owner was told the discrimination risk
  and chose to keep them (2026-12-08), so do not remove them unasked. Astro cannot run the function locally; test it with
  wrangler or by calling `onRequestPost` from Node with a fake `fetch`.
- **Band enquiries, mailing list**: email links (`mailto()` in
  `src/consts.ts`). The old ShoutOut mailing list sign-up was not recreated.
  A Brevo sign-up form could replace the mailing-list link later.
- **Table bookings**: link to the kitchen's own page (`TABLE_BOOKING_URL`).

## SEO rules

- Titles and descriptions are in `src/data/seo.ts`. Unlike Glendower these are
  NEW (the Wix ones were duplicated or wrong).
- One H1 per page. Every image has alt text (`src/data/photos.json`).
- `BarOrPub` structured data on every page (`Base.astro`): address, phone,
  opening hours, cuisine, menu link. `/ourfood` adds `Menu` data; `/events`
  adds one `Event` per upcoming event.
- Canonicals point at `https://www.the-cock.co.uk/...` (www is the main
  address; the bare domain redirects to it).
- A build is **live when `src/data/site.json` says `"live": true`** (set at
  go-live, 2026-12-08). `SITE_LIVE=false` in the environment forces a noindex
  staging build. The pages.dev address is always noindexed by header.

## Content rules

- Every fact on the site came from the Wix site or from the owner. Never
  invent events, prices, hours or claims.
- Opening hours and food hours are in `src/consts.ts` (used by the footer,
  the contact page and Google's data). Change them there only.
- **The food menu is typed out in `src/data/menu.ts`** from the printed menus
  (December 2026) so Google can read it. When the menu changes, update that
  file AND the two menu images in `src/assets/photos/food/`. Allergen notes
  are deliberately not typed out; the page points to the printed menu.
- The kitchen is "Love at First Bite", run from the hatch, Caribbean food.
- Draymans Rest bookings go to the Glendower site (`DRAYMANS_URL`).
- The footer credits PubPulse with a plain followed link, on purpose.
- British spelling. Dates as "20 July 2026".

## Images

- Pulled from Wix by `scripts/fetch-wix.sh` (one-off), then shrunk to web
  masters by `scripts/prepare-photos.mjs` (longest edge 2000px). The masters
  in `src/assets/photos/` are what gets committed.
- `src/data/photos.json` holds the alt text and caption for every photo. A
  photo without an entry fails the build.
- Astro builds the responsive WebP sizes at build time (`Photo.astro`).
- Stock images, the blurred meme on the old rewards page and the Glendower
  logo were dropped.

## Where things are

| What | Where |
| --- | --- |
| Business details, hours, nav, outside links | `src/consts.ts` |
| Page titles and descriptions | `src/data/seo.ts` |
| Events list | `src/data/events.json` (logic in `src/lib/events.ts`) |
| Food menu | `src/data/menu.ts` |
| Photo alt text and captions | `src/data/photos.json` |
| Page shell, structured data, lightbox | `src/layouts/Base.astro` |
| Redirects | `public/_redirects` |
| Headers (noindex on staging) | generated by `astro.config.mjs` |

## Commands

- `npm run build` then `npm run preview`: build and view locally.
- `npm run check:links`: checks every internal link, image and anchor in
  `dist/` and that all 12 pages have the right title and description.

## Still to do

1. Owner: Search Console access (submit the sitemap, watch for errors); the
   Wix renewal date.
2. Move DNS off Wix BEFORE Wix is cancelled. Never change the Google MX
   records.

## Settled with the owner (2026-12-07)

- **Open mic is discontinued.** No open mic content on the site; `/open-mic`
  redirects to `/live-music`.
- **The CAMRA discount has gone.** The treble-CAMRA section was removed from
  `/terms`, and the mention of it in the loyalty card rules. (The CAMRA
  *award* photos in the gallery stay.)
- **Always looking for staff**: the bar staff wording on `/job-opportunities`
  is permanent, not a dated vacancy.
- **Live music is on most Sundays, not all**: say "most Sunday afternoons",
  never "every Sunday".

## Open questions for the owner

- Mailing list: keep the email link, or set up a Brevo sign-up form?
