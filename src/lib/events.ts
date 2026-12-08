// ONE list of events feeds the Events page, the home page "Coming up" slider,
// the past-events archive and the Event data Google reads. It is made of:
//
//  - src/data/events-feed.json: what the pub has published in DiaryPulse
//    ("Show this event on our website"). Fetched fresh before every build by
//    scripts/sync-events.mjs. This is where new events come from.
//  - src/data/events.json: the old Wix diary, imported once in December 2026.
//    Kept for the archive and for events already booked in at the time.
//
// If the same event is in both, the DiaryPulse one replaces the old one and
// keeps any of the old details it leaves blank (see below).
//
// An event stops showing the day after it happens:
//  - at build time, past events are left out of the page altogether;
//  - in the browser, a tiny script (see Base.astro) hides any event whose
//    date has passed since the last build.
import type { ImageMetadata } from 'astro';
import wix from '../data/events.json';
import feed from '../data/events-feed.json';
import { rawImage } from './photos';
import { BUSINESS, SITE_URL } from '../consts';

export interface PubEvent {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24 hour. Optional. */
  start?: string;
  end?: string;
  /** Last day, for events that run over several days. YYYY-MM-DD. */
  endDate?: string;
  /** An outside web page about the event. Optional. */
  link?: string;
  category?: string;
  /** Path under src/assets/photos, e.g. "events/01.jpg". Optional. */
  poster?: string;
  blurb?: string;
  /** How to book, if the event is ticketed. Plain text. */
  booking?: string;
  image?: ImageMetadata;
}

// A DiaryPulse event REPLACES an old Wix one when they are the same event:
// same date, and either one title is a shorter form of the other ("Quiz Night"
// and "Quiz Night At The Cock!") or the titles share a telling word ("Pub
// Quiz" and "Quiz Night At The Cock!") and are not two different types of
// event. Two different acts on one day share no such word, so both stay.
// Whatever the DiaryPulse entry leaves blank (description, times, link,
// poster) is carried over from the old one, so the owner can publish an entry
// just to change the poster without retyping everything else.
const squash = (s?: string) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const within = (a: string, b: string) => a.length >= 4 && b.length >= 4 && (a.includes(b) || b.includes(a));
const COMMON = new Set(['night', 'cock', 'with', 'live', 'music', 'from', 'party', 'event', 'special', 'dereham', 'christmas', 'years', 'tribute', 'band']);
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !COMMON.has(w));
const sameEvent = (w: PubEvent, e: PubEvent) => {
  if (within(squash(w.title), squash(e.title))) return true;
  if (w.category && e.category && !within(squash(w.category), squash(e.category))) return false;
  const mine = new Set(words(e.title));
  return words(w.title).some((x) => mine.has(x));
};

const replaced = new Set<PubEvent>();
const merged: PubEvent[] = (feed as PubEvent[]).map((e) => {
  const old = (wix as PubEvent[]).find((w) => w.date === e.date && !replaced.has(w) && sameEvent(w, e));
  if (!old) return e;
  replaced.add(old);
  return {
    ...e,
    start: e.start ?? old.start,
    end: e.end ?? old.end,
    endDate: e.endDate ?? old.endDate,
    blurb: e.blurb || old.blurb,
    link: e.link ?? old.link,
    booking: e.booking ?? old.booking,
    poster: e.poster ?? old.poster,
  };
});
const raw: PubEvent[] = [...(wix as PubEvent[]).filter((e) => !replaced.has(e)), ...merged];

/** Today's date in the UK, as YYYY-MM-DD. */
export const ukToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const upcomingEvents = (): PubEvent[] => {
  const today = ukToday();
  return raw
    .filter((e) => (e.endDate ?? e.date) >= today)
    .sort((a, b) => (a.date + (a.start ?? '')).localeCompare(b.date + (b.start ?? '')))
    .map((e) => ({ ...e, image: e.poster ? rawImage(e.poster) : undefined }));
};

/** Events that have happened, newest first, for the archive page. Text only. */
export const pastEvents = (): PubEvent[] => {
  const today = ukToday();
  return raw
    .filter((e) => (e.endDate ?? e.date) < today)
    .sort((a, b) => (b.date + (b.start ?? '')).localeCompare(a.date + (a.start ?? '')));
};

/** "6 December" */
export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')).replace(',', '');

/** "Sunday 6 December 2026" */
export const longDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso + 'T12:00:00Z'),
  ).replace(',', '');

/** "15:00" -> "3pm", "19:30" -> "7.30pm" */
export const clock = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? '.' + String(m).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`;
};

export const timeRange = (e: PubEvent) =>
  e.endDate ? `until ${longDate(e.endDate)}` : e.start ? (e.end ? `${clock(e.start)} to ${clock(e.end)}` : `From ${clock(e.start)}`) : '';

/** UK offset for a date, so Google gets the right local time (GMT or BST). */
const ukOffset = (iso: string) => {
  const part = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', timeZoneName: 'shortOffset' })
    .formatToParts(new Date(iso + 'T12:00:00Z'))
    .find((p) => p.type === 'timeZoneName')!.value;
  // Summer reads "GMT+1"; winter reads "GMT" or "UTC" depending on the Node
  // version (Cloudflare's build said "UTC", which used to be taken as summer).
  return part.includes('+1') ? '+01:00' : '+00:00';
};

export const eventJsonLd = (e: PubEvent, imageUrl?: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: e.title,
  startDate: e.start ? `${e.date}T${e.start}:00${ukOffset(e.date)}` : e.date,
  ...(e.endDate ? { endDate: e.endDate } : e.end ? { endDate: `${e.date}T${e.end}:00${ukOffset(e.date)}` } : {}),
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  ...(e.blurb ? { description: e.blurb } : {}),
  ...(imageUrl ? { image: [imageUrl] } : {}),
  location: {
    '@type': 'Place',
    name: BUSINESS.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.street,
      addressLocality: BUSINESS.town,
      addressRegion: BUSINESS.county,
      postalCode: BUSINESS.postcode,
      addressCountry: 'GB',
    },
  },
  organizer: { '@type': 'Organization', name: BUSINESS.name, url: `${SITE_URL}/` },
});
