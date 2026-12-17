import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://gardenwithin.ca',
  // The forms' thank-you pages and draft previews aren't something to land on from search.
  integrations: [
    sitemap({ filter: (page) => !page.endsWith('/contact/thanks') && !page.endsWith('/tools/thanks') && !page.includes('/blog/draft/') }),
  ],
  // Build /blog as blog.html (not blog/index.html) so Cloudflare serves /blog directly
  // instead of redirecting to /blog/, and post URLs match the old Squarespace ones.
  trailingSlash: 'never',
  build: { format: 'file' },
});
