import type { Lang } from '../../domain/shared/i18n';
import type { Reference, Section } from '../../domain/shared/content';

/** Each section of the academic record and its URL per language (Spanish at the root). */
export const routes: Record<Section, Record<Lang, string>> = {
  home: { es: '/', en: '/en/' },
  research: { es: '/investigacion/', en: '/en/research/' },
  publications: { es: '/publicaciones/', en: '/en/publications/' },
  teaching: { es: '/docencia/', en: '/en/teaching/' },
  students: { es: '/alumnos/', en: '/en/students/' },
  cv: { es: '/cv/', en: '/en/cv/' },
};

export const NAV: readonly Section[] = ['research', 'publications', 'teaching', 'students', 'cv'];

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');
export const htmlLang: Record<Lang, string> = { es: 'es-AR', en: 'en' };

/** Turns a domain reference into an href for the current language. */
export const hrefOf = (ref: Reference, lang: Lang): string =>
  'section' in ref ? routes[ref.section][lang] : ref.url;
