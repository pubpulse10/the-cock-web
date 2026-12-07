// Checks the built site in dist/:
//  - all 12 pages exist, with the title and description from src/data/seo.ts
//  - every internal link, image and #anchor points at something that exists
//  - no internal link has a trailing slash or .html
// Run with: npm run check:links   (after npm run build)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const seoSrc = fs.readFileSync(path.join(root, 'src/data/seo.ts'), 'utf8');
const pages = [...seoSrc.matchAll(/^  '(\/[a-z-]*)': \{/gm)].map((m) => m[1]);
const redirects = fs.readFileSync(path.join(dist, '_redirects'), 'utf8').split('\n')
  .filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().split(/\s+/)[0]);

const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const fileFor = (p) => path.join(dist, p === '/' ? 'index.html' : `${p.slice(1)}.html`);
const problems = [];
let links = 0;

if (pages.length !== 12) problems.push(`expected 12 pages in seo.ts, found ${pages.length}`);

const html = {};
for (const p of pages) {
  if (!fs.existsSync(fileFor(p))) { problems.push(`${p}: page file missing`); continue; }
  html[p] = fs.readFileSync(fileFor(p), 'utf8');
}

for (const [p, h] of Object.entries(html)) {
  const block = seoSrc.slice(seoSrc.indexOf(`'${p}': {`));
  const wantTitle = block.match(/title: (['"])(.*?)\1,\n/)[2].replace(/\\'/g, "'");
  const wantDesc = block.match(/description:\s*\n?\s*(['"])(.*?)\1,\n/s)[2].replace(/\\'/g, "'");
  const title = decode((h.match(/<title>(.*?)<\/title>/s) || [, ''])[1]);
  const desc = decode((h.match(/<meta name="description" content="(.*?)">/s) || [, ''])[1]);
  if (title !== wantTitle) problems.push(`${p}: title is "${title}", expected "${wantTitle}"`);
  if (desc !== wantDesc) problems.push(`${p}: description differs from seo.ts`);
  const canon = (h.match(/<link rel="canonical" href="(.*?)">/) || [, ''])[1];
  if (canon !== `https://www.the-cock.co.uk${p === '/' ? '/' : p}`) problems.push(`${p}: canonical is ${canon}`);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) problems.push(`${p}: should have exactly one <h1>`);
  if (!h.includes('"@type":"BarOrPub"')) problems.push(`${p}: BarOrPub data missing`);
  for (const m of h.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) problems.push(`${p}: image without alt: ${m[0].slice(0, 80)}`);
  }

  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = decode(m[1]);
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
    links++;
    const [pathPart, hash] = url.split('#');
    if (pathPart === '') { // same-page anchor
      if (hash && !new RegExp(`id="${hash}"`).test(h)) problems.push(`${p}: anchor #${hash} not on this page`);
      continue;
    }
    if (pathPart.startsWith('/_astro/') || /\.(png|ico|jpg|webp|avif|xml|txt|js|css)$/.test(pathPart)) {
      if (!fs.existsSync(path.join(dist, decodeURIComponent(pathPart)))) problems.push(`${p}: missing file ${pathPart}`);
      continue;
    }
    if (pathPart !== '/' && (pathPart.endsWith('/') || pathPart.endsWith('.html'))) problems.push(`${p}: link ${url} has a trailing slash or .html`);
    if (!pages.includes(pathPart)) { problems.push(`${p}: link to unknown page ${url}`); continue; }
    if (hash && !new RegExp(`id="${hash}"`).test(html[pathPart] || '')) problems.push(`${p}: ${url} anchor not found on target page`);
  }
  for (const m of h.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of decode(m[1]).split(',')) {
      const u = part.trim().split(/\s+/)[0];
      links++;
      if (u.startsWith('/') && !fs.existsSync(path.join(dist, decodeURIComponent(u)))) problems.push(`${p}: missing srcset file ${u}`);
    }
  }
}

for (const r of redirects) {
  if (pages.includes(r)) problems.push(`_redirects: ${r} is a real page and must not be redirected`);
}
for (const f of ['sitemap.xml', 'robots.txt', '_headers', '_redirects', '404.html']) {
  if (!fs.existsSync(path.join(dist, f))) problems.push(`missing dist/${f}`);
}
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
for (const p of pages) {
  if (!sitemap.includes(`<loc>https://www.the-cock.co.uk${p === '/' ? '/' : p}</loc>`)) problems.push(`sitemap.xml: ${p} missing`);
}

console.log(`${pages.length} pages, ${links} internal links and images checked, ${redirects.length} redirect rules.`);
if (problems.length) {
  console.log(`\n${problems.length} PROBLEM(S):`);
  for (const x of problems) console.log(' - ' + x);
  process.exit(1);
}
console.log('All good: titles, descriptions, canonicals, links, images, anchors and sitemap.');
