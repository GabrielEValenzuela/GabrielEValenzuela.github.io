#!/usr/bin/env node
/**
 * End-to-end checks against a running `npm run preview` (default http://localhost:4321).
 *  - screenshots: every page × 1440/390 × light/dark → screenshots/
 *  - no console errors / page errors, no horizontal overflow
 *  - every internal link resolves (200)
 *  - hero net animates normally, pauses on hover, stays static + no GSAP under reduced motion
 *  - keyboard: Tab reaches every focusable element, with a visible focus indicator
 * Exit code 1 if any check fails.
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const OUT = 'screenshots';
const PAGES = [
  '/',
  '/cv/',
  '/investigacion/',
  '/docencia/',
  '/alumnos/',
  '/publicaciones/',
  '/en/',
  '/en/cv/',
  '/en/research/',
  '/en/teaching/',
  '/en/students/',
  '/en/publications/',
];
const WIDTHS = [1440, 390];
const SCHEMES = ['light', 'dark'];

const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.log(`  ✗ ${msg}`);
};
const ok = (msg) => console.log(`  ✓ ${msg}`);
const slug = (p) =>
  (p === '/'
    ? 'home-es'
    : p.replace(/^\/|\/$/g, '').replaceAll('/', '-') + (p.startsWith('/en/') ? '' : '-es')
  ).replace(/^en$/, 'home-en');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

// ---------- screenshots, console, overflow ----------
console.log('\n# Screenshots, console errors, overflow');
const internalLinks = new Set();
for (const scheme of SCHEMES) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: scheme,
      reducedMotion: 'no-preference',
    });
    for (const path of PAGES) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
      if (res?.status() !== 200) fail(`${path} returned ${res?.status()}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) fail(`${path} @${width} ${scheme}: horizontal overflow ${overflow}px`);
      if (errors.length) fail(`${path} @${width} ${scheme}: console errors: ${errors.join(' | ')}`);
      await page.screenshot({ path: `${OUT}/${slug(path)}-${width}-${scheme}.png`, fullPage: true });
      if (width === 1440 && scheme === 'light') {
        for (const href of await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')))) {
          if (href && href.startsWith('/')) internalLinks.add(href);
          if (href && href.startsWith('#')) {
            const exists = await page.$(href);
            if (!exists) fail(`${path}: anchor ${href} has no target`);
          }
        }
      }
      await page.close();
    }
    await ctx.close();
  }
}
ok(`${PAGES.length * WIDTHS.length * SCHEMES.length} screenshots in ${OUT}/`);

// ---------- narrowest phone (320px) and 200% zoom (1440 → 720 CSS px) ----------
console.log('\n# Reflow at 320px and 200% zoom');
for (const width of [320, 720]) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await ctx.newPage();
  let bad = 0;
  for (const path of PAGES) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const clipped = await page.$$eval('a, button, h1, h2, h3, p', (els) =>
      els
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
        })
        .map((e) => e.textContent.trim().slice(0, 30)),
    );
    if (overflow > 0 || clipped.length) {
      bad++;
      fail(`${path} @${width}: overflow ${overflow}px, clipped: ${clipped.join(' | ')}`);
    }
  }
  if (!bad) ok(`no overflow or clipped content at ${width}px`);
  await ctx.close();
}

// ---------- links ----------
console.log('\n# Internal links');
{
  const ctx = await browser.newContext();
  const extra = ['/robots.txt', '/llms.txt', '/sitemap-index.xml', '/favicon.svg', '/og.png'];
  for (const href of [...internalLinks, ...extra]) {
    const r = await ctx.request.get(BASE + href);
    if (r.status() !== 200) fail(`link ${href} → ${r.status()}`);
  }
  ok(`${internalLinks.size + extra.length} internal URLs checked`);
  await ctx.close();
}

// ---------- Petri net motion ----------
const tokenSnapshot = (page) =>
  page.$$eval(
    '[data-petri] [data-place]',
    (gs) =>
      gs.map((g) => `${g.getAttribute('data-place')}:${g.querySelectorAll('.token').length}`).join(',') +
      '|' +
      document.querySelectorAll('[data-petri] .flying circle').length,
  );

console.log('\n# Petri net: normal motion');
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.mouse.move(5, 890); // keep the pointer away from the net
  await page
    .waitForFunction(() => document.querySelector('[data-petri]')?.getAttribute('data-state') === 'running', null, {
      timeout: 5000,
    })
    .then(
      () => ok('state = running'),
      () => fail('net never reached running state'),
    );
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    seen.add(await tokenSnapshot(page));
    await page.waitForTimeout(200);
  }
  if (seen.size > 2) ok(`tokens move (${seen.size} distinct frames in 6s)`);
  else fail('tokens do not seem to move');

  await page.hover('[data-petri] svg');
  await page.waitForTimeout(300);
  const state = await page.getAttribute('[data-petri]', 'data-state');
  const a = await tokenSnapshot(page);
  await page.waitForTimeout(2500);
  const b = await tokenSnapshot(page);
  if (state === 'paused' && a === b) ok('hover pauses the net');
  else fail(`hover did not pause (state=${state}, changed=${a !== b})`);

  // WCAG 2.2.2: a visible, keyboard-operable control pauses and resumes the motion.
  await page.mouse.move(5, 890);
  const toggle = page.locator('[data-petri-toggle]:visible').first();
  await toggle.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const pressed = await toggle.getAttribute('aria-pressed');
  const c = await tokenSnapshot(page);
  await page.waitForTimeout(2500);
  const d = await tokenSnapshot(page);
  if (pressed === 'true' && c === d) ok('pause button stops the net (keyboard)');
  else fail(`pause button did not stop the net (aria-pressed=${pressed}, changed=${c !== d})`);
  await page.keyboard.press('Enter');
  const resumed = await toggle.getAttribute('aria-pressed');
  if (resumed === 'false') ok('pause button resumes the net');
  else fail(`pause button did not resume (aria-pressed=${resumed})`);
  await ctx.close();
}

console.log('\n# Petri net: prefers-reduced-motion: reduce');
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const gsapRequests = [];
  page.on('request', (r) => /gsap/i.test(r.url()) && gsapRequests.push(r.url()));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const a = await tokenSnapshot(page);
  await page.waitForTimeout(4000);
  const b = await tokenSnapshot(page);
  const state = await page.getAttribute('[data-petri]', 'data-state');
  if (a === b && state === 'static') ok('net is static with the initial marking');
  else fail(`reduced motion: net changed or state=${state}`);
  const loadedGsap =
    gsapRequests.length > 0 ||
    (await page.evaluate(() =>
      performance.getEntriesByType('resource').some((e) => /gsap|petri-anim.*gsap/i.test(e.name)),
    ));
  if (!loadedGsap) ok('GSAP not requested');
  else fail(`GSAP loaded under reduced motion: ${gsapRequests.join(', ')}`);
  const toggleVisible = await page.locator('[data-petri-toggle]:visible').count();
  if (toggleVisible === 0) ok('no pause button when nothing moves');
  else fail('pause button shown although the net is static');
  await ctx.close();
}

// ---------- keyboard ----------
console.log('\n# Keyboard navigation');
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  for (const path of PAGES) {
    const page = await ctx.newPage();
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const expected = await page.$$eval(
      'a[href], button, [tabindex="0"]',
      (els) => els.filter((e) => !e.closest('[hidden]') && getComputedStyle(e).visibility !== 'hidden').length,
    );
    const reached = new Set();
    let noRing = [];
    for (let i = 0; i < expected + 5; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const all = [...document.querySelectorAll('a[href], button, [tabindex="0"]')];
        return {
          idx: all.indexOf(el),
          ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
          label: (el.textContent || el.tagName).trim().slice(0, 30),
        };
      });
      if (!info) continue;
      reached.add(info.idx);
      if (!info.ring) noRing.push(info.label);
    }
    if (reached.size >= expected) ok(`${path}: ${reached.size}/${expected} focusable reached`);
    else fail(`${path}: only ${reached.size}/${expected} focusable reached by Tab`);
    noRing = [...new Set(noRing)];
    if (noRing.length) fail(`${path}: no visible focus ring on: ${noRing.join(', ')}`);
    // skip link works
    if (path === '/') {
      await page.keyboard.press('Home');
      await page.goto(BASE + path);
      await page.keyboard.press('Tab');
      const first = await page.evaluate(() => document.activeElement?.className);
      await page.keyboard.press('Enter');
      const target = await page.evaluate(() => document.activeElement?.id);
      if (first?.includes('skip-link') && target === 'main') ok('skip link is first and moves focus to <main>');
      else fail(`skip link: first=${first}, focus after=${target}`);
    }
    await page.close();
  }
  await ctx.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} check(s) FAILED` : '\nAll checks passed');
process.exit(failures.length ? 1 : 0);
