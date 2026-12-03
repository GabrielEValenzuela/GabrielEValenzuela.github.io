import type { Lang } from '../lib/data';

export type RouteKey = 'home' | 'cv' | 'research' | 'teaching' | 'students' | 'publications';

/** ES ↔ EN route pairs. Spanish is the default locale, served at the root. */
export const routes: Record<RouteKey, Record<Lang, string>> = {
  home: { es: '/', en: '/en/' },
  cv: { es: '/cv/', en: '/en/cv/' },
  research: { es: '/investigacion/', en: '/en/research/' },
  teaching: { es: '/docencia/', en: '/en/teaching/' },
  students: { es: '/alumnos/', en: '/en/students/' },
  publications: { es: '/publicaciones/', en: '/en/publications/' },
};

export const navOrder: RouteKey[] = ['home', 'research', 'publications', 'teaching', 'students', 'cv'];

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');
export const htmlLang: Record<Lang, string> = { es: 'es-AR', en: 'en' };
