import { describe, expect, it } from 'vitest';
import { isPlaceholder } from '../shared/content';
import { groupByKind, type Mentorship } from './mentoring';
import { featured, type Project } from './research';
import { notAfter } from './cv';
import { foldVersions, groupByYear, publicationHref, type Publication } from './publication';
import { profileLinks, type Profile } from './profile';
import { byYear, type Talk } from './talk';
import { byTenure, type Course } from './teaching';

const t = (s: string) => ({ es: s, en: s });

describe('shared content rules', () => {
  it('recognizes placeholders', () => {
    expect(isPlaceholder('TODO: x')).toBe(true);
    expect(isPlaceholder('  TODO')).toBe(true);
    expect(isPlaceholder('TODOS los días')).toBe(false);
    expect(isPlaceholder(null)).toBe(false);
  });
});

describe('mentoring', () => {
  const m = (id: string, kind: Mentorship['kind'], status: Mentorship['status'] = 'active'): Mentorship => ({
    kind,
    status,
    period: '2026',
    role: t('r'),
    degree: null,
    topic: t(id),
    students: [{ name: id, github: null, linkedin: null }],
  });
  it('groups by kind, thesis first, ongoing before finished, skipping empty kinds', () => {
    const g = groupByKind([m('a', 'teaching-assistant'), m('old', 'thesis', 'finished'), m('new', 'thesis')]);
    expect(g.map((x) => x.kind)).toEqual(['thesis', 'teaching-assistant']);
    expect(g[0]!.items.map((x) => x.topic!.es)).toEqual(['new', 'old']);
  });
});

describe('research', () => {
  const p = (id: string, status: Project['status']): Project => ({
    id,
    title: t(id),
    status,
    summary: t(''),
    links: [],
  });
  it('features the first project and lists active ones before finished', () => {
    const r = featured([p('main', 'active'), p('old', 'finished'), p('new', 'active')]);
    expect(r.main?.id).toBe('main');
    expect(r.others.map((x) => x.id)).toEqual(['new', 'old']);
    expect(featured([]).main).toBeNull();
  });
});

describe('publications', () => {
  const pub = (title: string, year: number | null, doi: string | null = null): Publication => ({
    key: title,
    type: 'article',
    title,
    language: 'en',
    authors: [],
    year,
    venue: '',
    doi,
    url: 'https://x.org',
    related: [],
  });
  it('groups by year (newest first, undated last) and sorts titles', () => {
    const g = groupByYear([pub('b', 2024), pub('a', 2024), pub('z', null), pub('c', 2026)]);
    expect(g.map((x) => x.year)).toEqual([2026, 2024, null]);
    expect(g[1]!.items.map((x) => x.title)).toEqual(['a', 'b']);
  });
  it('folds other versions of the same work under the main entry', () => {
    const journal = { ...pub('Journal version', 2026), related: ['Conference version'] };
    const works = foldVersions([journal, pub('Conference version', 2025), pub('Other', 2025)]);
    expect(works.map((w) => w.title)).toEqual(['Journal version', 'Other']);
    expect(works[0]!.versions.map((v) => v.year)).toEqual([2025]);
    expect(works[1]!.versions).toEqual([]);
    // the work is placed in the year it first appeared
    expect(works[0]!.firstYear).toBe(2025);
    expect(groupByYear(works).map((g) => [g.year, g.items.length])).toEqual([[2025, 2]]);
  });

  it('prefers the DOI resolver as canonical link', () => {
    expect(publicationHref(pub('a', 2024, '10.1/x'))).toBe('https://doi.org/10.1/x');
    expect(publicationHref(pub('a', 2024))).toBe('https://x.org');
  });
});

describe('teaching', () => {
  const c = (name: string, since: number | null, until: number | null): Course => ({
    name: t(name),
    institution: 'U',
    role: t('r'),
    since,
    until,
    program: null,
    materials: null,
  });
  it('separates courses taught now from earlier ones, most recent first', () => {
    const { current, past } = byTenure([
      c('so', 2024, null),
      c('ed3', 2025, 2025),
      c('ayed', null, null),
      c('ish', 2026, 2026),
    ]);
    expect(current.map((x) => x.name.es)).toEqual(['so', 'ayed']);
    expect(past.map((x) => x.name.es)).toEqual(['ish', 'ed3']);
  });
});

describe('talks', () => {
  it('sorts newest first with unknown years last', () => {
    const k = (year: Talk['year'], title: string): Talk => ({ year, title, language: 'en', event: '', url: null });
    expect(byYear([k(2022, 'a'), k('TODO', 'b'), k(2025, 'c')]).map((x) => x.title)).toEqual(['c', 'a', 'b']);
  });
});

describe('profile', () => {
  it('lists existing links in a stable order', () => {
    const p = { links: { linkedin: 'l', github: 'g' } } as unknown as Profile;
    expect(profileLinks(p).map((l) => l.kind)).toEqual(['github', 'linkedin']);
  });
});

describe('notAfter', () => {
  const ym = (year: number, month: number | null = null) => ({ year, month });
  it('orders year-months and treats a bare year as the whole year', () => {
    expect(notAfter(ym(2022, 9), ym(2024, 3))).toBe(true);
    expect(notAfter(ym(2024, 3), ym(2022, 9))).toBe(false);
    expect(notAfter(ym(2024, 6), ym(2024))).toBe(true);
    expect(notAfter(ym(2024), ym(2024, 1))).toBe(true);
    expect(notAfter(ym(2025), ym(2024, 12))).toBe(false);
  });
});
