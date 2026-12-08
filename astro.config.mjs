import { defineConfig } from 'astro/config';
import fs from 'node:fs';

// The live switch is src/data/site.json ("live": true), set on 8 December 2026
// when the owner said to go live. It is in the code, not a Cloudflare
// environment variable, because Claude cannot reach the Cloudflare dashboard
// from this PC. SITE_LIVE=false in the environment forces a staging build.
// The pages.dev address is noindexed by the header rule below either way.
const site = JSON.parse(fs.readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));
const LIVE = process.env.SITE_LIVE === 'true' || (site.live === true && process.env.SITE_LIVE !== 'false');

/** Writes dist/_headers. Staging gets X-Robots-Tag: noindex on every URL. */
function headersFile() {
  return {
    name: 'the-cock-headers',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const lines = [
          '/*',
          '  X-Content-Type-Options: nosniff',
          '  Referrer-Policy: strict-origin-when-cross-origin',
          ...(LIVE ? [] : ['  X-Robots-Tag: noindex, nofollow']),
          '',
          '# Hashed build assets never change.',
          '/_astro/*',
          '  Cache-Control: public, max-age=31536000, immutable',
          '',
          '# The pages.dev address must never be indexed, even after go-live.',
          'https://:project.pages.dev/*',
          '  X-Robots-Tag: noindex, nofollow',
          '',
        ];
        fs.writeFileSync(new URL('_headers', dir), lines.join('\n'));
      },
    },
  };
}

export default defineConfig({
  site: 'https://www.the-cock.co.uk',
  // Every page is built as /name.html so Cloudflare Pages serves it at
  // /name with NO trailing slash (and 308s /name/ back to /name).
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [headersFile()],
  image: { responsiveStyles: false },
});
