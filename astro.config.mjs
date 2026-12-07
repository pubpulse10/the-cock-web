import { defineConfig } from 'astro/config';
import fs from 'node:fs';

// SITE_LIVE=true is set ONLY on the production build once the owner has
// approved go-live. Anything else is staging and is noindexed everywhere.
const LIVE = process.env.SITE_LIVE === 'true';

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
