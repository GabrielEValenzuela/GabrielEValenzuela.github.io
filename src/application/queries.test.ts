/**
 * Use cases tested against in-memory adapters: no files, no framework.
 * This is what the ports buy us.
 */
import { describe, expect, it } from 'vitest';
import { createQueries } from './queries';
import type { AcademicRecordRepository, HeroFigure, HeroNetSource } from './ports';
import type { Publication } from '../domain/academic/publication';

const t = (s: string) => ({ es: s, en: s });
const pub = (key: string, year: number, related: string[] = []): Publication => ({
  key,
  type: 'article',
  title: key,
  language: 'es',
  authors: [],
  year,
  venue: '',
  doi: null,
  url: null,
  related,
});

const record: AcademicRecordRepository = {
  profile: () => ({
    name: 'Ada',
    short: 'A',
    headline: t('h'),
    roles: [t('r')],
    affiliations: [],
    email: null,
    links: { linkedin: 'https://l', github: 'https://g' },
    bio: t('b'),
    interests: [],
  }),
  courses: () => [
    { name: t('old'), institution: 'U', role: t('r'), since: 2025, until: 2025, program: null, materials: null },
    { name: t('now'), institution: 'U', role: t('r'), since: 2024, until: null, program: null, materials: null },
  ],
  teachingResources: () => [
    { year: 2021, title: t('old'), url: 'https://o' },
    { year: 2024, title: t('new'), url: 'https://n' },
  ],
  mentorships: () => [],
  projects: () => [
    { id: 'main', title: t('Main'), status: 'active', summary: t(''), links: [] },
    { id: 'old', title: t('Old'), status: 'finished', summary: t(''), links: [] },
  ],
  publications: () => [pub('journal', 2026, ['conf']), pub('conf', 2025), pub('poster', 2026)],
  talks: () => [],
  cv: () => ({ summary: t('s'), sections: [] }),
};
const hero: HeroNetSource = { heroNet: () => ({ philosophers: 1 }) as HeroFigure };
const q = createQueries(record, hero);

describe('use cases over in-memory adapters', () => {
  it('lists profile links in canonical order', () => {
    expect(q.getProfileLinks().map((l) => l.kind)).toEqual(['github', 'linkedin']);
  });

  it('features the first project', () => {
    expect(q.getResearch().main?.id).toBe('main');
  });

  it('folds versions and places works by first appearance', () => {
    const groups = q.getPublicationsByYear();
    expect(groups.map((g) => [g.year, g.items.map((i) => i.key)])).toEqual([
      [2026, ['poster']],
      [2025, ['journal']],
    ]);
  });

  it('lists teaching resources newest first', () => {
    expect(q.getTeachingResources().map((r) => r.year)).toEqual([2024, 2021]);
  });

  it('exposes the record as-is where no rule applies', () => {
    expect(q.getProfile().name).toBe('Ada');
    expect(q.getTeaching().current.map((c) => c.name.es)).toEqual(['now']);
    expect(q.getTeaching().past.map((c) => c.name.es)).toEqual(['old']);
    expect(q.getCv().summary.es).toBe('s');
    expect(q.getMentorshipsByKind()).toEqual([]);
    expect(q.getTalks()).toEqual([]);
  });

  it('passes the hero figure through from its port', () => {
    expect(q.getHeroNet().philosophers).toBe(1);
  });
});
