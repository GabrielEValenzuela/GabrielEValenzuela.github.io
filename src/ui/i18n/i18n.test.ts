/** Translation integrity: both languages expose the same copy, and every page has a URL per language. */
import { describe, expect, it } from 'vitest';
import { LANGS } from '../../domain/shared/i18n';
import { htmlLang, NAV, otherLang, routes, SECTIONS } from './routes';
import { strings, t } from './strings';

/** Every leaf path of an object ("nav.home", "petri.desc", …). */
const paths = (o: object, prefix = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? paths(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

const leaves = (o: object): unknown[] =>
  Object.values(o).flatMap((v) => (v && typeof v === 'object' ? leaves(v) : [v]));

describe('UI strings', () => {
  it('has exactly the same keys in Spanish and English', () => {
    expect(paths(strings.en).sort()).toEqual(paths(strings.es).sort());
  });

  it('has no empty text in either language', () => {
    for (const lang of LANGS) {
      const empty = leaves(strings[lang]).filter((v) => typeof v === 'string' && v.trim() === '');
      expect(empty, lang).toEqual([]);
    }
  });

  it('names every page and describes it for search engines', () => {
    for (const lang of LANGS) {
      for (const section of SECTIONS) {
        expect(t(lang).nav[section]).toBeTruthy();
        expect(t(lang).description[section].length, `${lang}.${section}`).toBeGreaterThan(50);
      }
    }
  });

  it('describes the Petri net with its number of philosophers', () => {
    expect(t('es').petri.desc(3)).toContain('3');
    expect(t('en').petri.desc(7)).toContain('7');
  });
});

describe('routes', () => {
  it('serves Spanish at the root and English under /en/, with trailing slashes', () => {
    for (const section of SECTIONS) {
      expect(routes[section].es.startsWith('/en/')).toBe(false);
      expect(routes[section].en.startsWith('/en/')).toBe(true);
      for (const lang of LANGS) expect(routes[section][lang].endsWith('/'), `${section}.${lang}`).toBe(true);
    }
  });

  it('has unique URLs', () => {
    const all = SECTIONS.flatMap((s) => LANGS.map((l) => routes[s][l]));
    expect(new Set(all).size).toBe(all.length);
  });

  it('navigates to every page except home (reached through the name)', () => {
    expect([...NAV].sort()).toEqual(SECTIONS.filter((s) => s !== 'home').sort());
  });

  it('switches language and tags it for the document', () => {
    expect(otherLang('es')).toBe('en');
    expect(otherLang('en')).toBe('es');
    expect(htmlLang).toEqual({ es: 'es-AR', en: 'en' });
  });
});
