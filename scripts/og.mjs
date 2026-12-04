#!/usr/bin/env node
/** Renders public/og.png (1200×630) from the running preview's home hero (static net). */
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'light',
  reducedMotion: 'reduce',
  deviceScaleFactor: 1,
});
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({
  content: `
  .site-header, figcaption, .roles, .actions { display: none !important; }
  .hero { padding-block: 64px 0 !important; min-height: 630px; align-content: center; }
  .bio { display: none; }
`,
});
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('wrote public/og.png');
