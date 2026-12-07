// Turns the diary exported from the old Wix "Events Calendar" app
// (data-source/wix-events.csv) into src/data/events.json, and downloads the
// posters of events that are still to come into src/assets/photos/events/.
// Run with: node scripts/import-events.mjs
// Safe to run again: it rebuilds events.json from the CSV every time, so do
// NOT run it once events are being added to events.json by hand.
import fs from 'node:fs';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const text = fs.readFileSync(new URL('data-source/wix-events.csv', root), 'utf8').replace(/^\uFEFF/, '');

function parseCsv(s) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const decode = (s) => s
  .replace(/<\s*br\s*\/?>|<\/p>|<\/div>|<\/li>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n\s*/g, '\n').trim();

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
const posterDir = new URL('src/assets/photos/events/', root);
fs.mkdirSync(posterDir, { recursive: true });

async function download(url) {
  for (let n = 0; n < 6; n++) {
    try { const r = await fetch(url); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {}
    await new Promise((r) => setTimeout(r, 800));
  }
  return null;
}

const events = [];
const posters = new Map();
let failed = 0;
for (const r of parseCsv(text)) {
  const live = r['Subject'].includes('♬');
  const title = decode(r['Subject'].replace(/♬/g, ''));
  const allDay = r['All Day Event'] === 'True' || r['Date Only'] === 'True';
  const e = { title, date: r['Start date'] };
  if (!allDay) { e.start = r['Start time']; if (r['End time']) e.end = r['End time']; }
  // An end after midnight is still the same night out, not a second day.
  if (r['End date'] && r['End date'] !== r['Start date'] && !(r['End time'] <= '06:00' && !allDay)) e.endDate = r['End date'];
  if (live) e.category = 'Live music'; else if (/quiz/i.test(title)) e.category = 'Quiz';
  const blurb = decode(r['Description']); if (blurb) e.blurb = blurb;
  const link = r['Link'].trim();
  if (/^https?:\/\//.test(link) && !/the-cock\.co\.uk/.test(link)) e.link = link;

  // Posters: only for events still to come. The archive is text only.
  let img = r['Image'].trim();
  if (img && e.date >= today) {
    img = img.replace(/(\/media\/[^/]+)\/v1\/.*/, '$1'); // Wix: ask for the original
    if (!posters.has(img)) {
      const name = img.split('/').pop().replace(/~mv2/, '').replace(/^img_/, '').replace(/\.\w+$/, '').replace(/[^A-Za-z0-9]/g, '').slice(0, 16).toLowerCase() + '.jpg';
      const file = new URL(name, posterDir);
      if (!fs.existsSync(file)) {
        const buf = await download(img);
        if (buf) await sharp(buf).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 88 }).toFile(file.pathname.replace(/^\/(\w:)/, '$1').replace(/%20/g, ' '));
        else { failed++; console.log('could not download', img); }
      }
      posters.set(img, fs.existsSync(file) ? `events/${name}` : null);
    }
    if (posters.get(img)) e.poster = posters.get(img);
  }
  events.push(e);
}
events.sort((a, b) => (a.date + (a.start ?? '')).localeCompare(b.date + (b.start ?? '')));
fs.writeFileSync(new URL('src/data/events.json', root), JSON.stringify(events, null, 1) + '\n');
const up = events.filter((e) => e.date >= today);
console.log(`${events.length} events: ${up.length} upcoming, ${events.length - up.length} past. ${posters.size} posters, ${failed} failed.`);
