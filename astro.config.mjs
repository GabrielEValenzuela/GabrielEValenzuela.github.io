// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages user site: repo GabrielEValenzuela/GabrielEValenzuela.github.io,
// served at the root (no `base`). Pages hostnames are lowercase.
export const SITE_URL = 'https://gabrielevalenzuela.github.io';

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
