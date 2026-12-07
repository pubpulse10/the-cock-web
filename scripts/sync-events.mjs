// Fetches the events the pub has published in DiaryPulse, before every build.
//
// The pub adds an event in DiaryPulse and ticks "Show this event on our
// website". DiaryPulse publishes those events at <widget link>/events.json and
// asks Cloudflare Pages to rebuild this site. This script runs first in that
// build (npm "prebuild"), and writes:
//
//   src/data/events-feed.json            the events, in this site's own shape
//   src/assets/photos/events/dp-*.jpg    posters for events still to come
//
// Both are generated, never committed (.gitignore). src/lib/events.ts merges
// the feed with the old Wix list in src/data/events.json.
//
// If DiaryPulse cannot be reached:
//   - on Cloudflare Pages the build FAILS, so the live site stays as it was
//     rather than being published with its events missing;
//   - on a laptop it warns and carries on with whatever was fetched last.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'src/data/events-feed.json');
const POSTERS = join(root, 'src/assets/photos/events');
const config = JSON.parse(await readFile(join(root, 'src/data/diarypulse.json'), 'utf8'));
const widgetUrl = (config.widgetUrl || '').replace(/\/+$/, '');

const onCloudflare = Boolean(process.env.CF_PAGES);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const POSTER_FILE = /^[a-f0-9]{32}\.(jpg|jpeg|png|webp)$/;

async function get(url, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`${res.status} from ${new URL(url).pathname.split('/').pop()}`);
      return res;
    } catch (err) {
      last = err;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
  throw last;
}

async function removeOldPosters(keep) {
  if (!existsSync(POSTERS)) return;
  for (const name of await readdir(POSTERS)) {
    if (name.startsWith('dp-') && !keep.has(name)) await rm(join(POSTERS, name));
  }
}

async function sync() {
  const origin = new URL(widgetUrl).origin;
  const feed = await (await get(`${widgetUrl}/events.json`)).json();
  if (!feed || !Array.isArray(feed.events)) throw new Error('feed has no events list');

  const events = [];
  const keep = new Set();
  await mkdir(POSTERS, { recursive: true });

  for (const e of feed.events) {
    const title = String(e.title || '').trim();
    if (!title || !ISO_DATE.test(e.date || '')) continue;
    const event = { title, date: e.date, source: 'diarypulse' };
    if (HHMM.test(e.start || '')) event.start = e.start;
    if (HHMM.test(e.end || '')) event.end = e.end;
    if (e.category) event.category = String(e.category).trim();
    if (e.description) event.blurb = String(e.description).replace(/\r\n?/g, '\n').trim();
    if (/^https?:\/\//.test(e.link || '')) event.link = e.link;

    // Posters only for events still to come: the archive is text only.
    const p = e.poster;
    if (e.date >= today && p && POSTER_FILE.test(p.file || '') && String(p.url || '').startsWith(origin + '/')) {
      const name = `dp-${p.file}`;
      if (!existsSync(join(POSTERS, name))) {
        const res = await get(p.url);
        await writeFile(join(POSTERS, name), Buffer.from(await res.arrayBuffer()));
      }
      keep.add(name);
      event.poster = `events/${name}`;
    }
    events.push(event);
  }

  await removeOldPosters(keep);
  await writeFile(OUT, JSON.stringify(events, null, 1) + '\n');
  console.log(`sync-events: ${events.length} event(s) from DiaryPulse, ${keep.size} poster(s).`);
}

if (!widgetUrl) {
  await removeOldPosters(new Set());
  await writeFile(OUT, '[]\n');
  console.log('sync-events: no DiaryPulse link set in src/data/diarypulse.json, using events.json only.');
} else {
  try {
    await sync();
  } catch (err) {
    if (onCloudflare) {
      console.error(`sync-events: could not read the DiaryPulse events feed (${err.message}). Stopping the build so the live site keeps its current events.`);
      process.exit(1);
    }
    console.warn(`sync-events: could not read the DiaryPulse events feed (${err.message}). Carrying on with the last copy.`);
    if (!existsSync(OUT)) await writeFile(OUT, '[]\n');
  }
}
