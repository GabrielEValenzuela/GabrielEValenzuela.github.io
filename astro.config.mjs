// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// TODO: replace with your GitHub username → https://<username>.github.io
// (user site: repo must be named <username>.github.io, no `base` needed)
export const SITE_URL = 'https://TODO-username.github.io';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always', // GitHub Pages serves /x/ without a redirect
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    // hreflang alternates live in <head> (ES/EN slugs differ, so the
    // sitemap's path-based i18n pairing would be wrong).
    sitemap(),
  ],
});
