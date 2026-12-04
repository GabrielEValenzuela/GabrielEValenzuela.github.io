import { describe, expect, it } from 'vitest';
import { isoDate, isPlaceholder } from '../shared/content';
import { latest } from './news';
import { groupByRole, type Student } from './mentoring';
import { featured, type Project } from './research';
import { groupByYear, publicationHref, type Publication } from './publication';
import { profileLinks, type Profile } from './profile';
import { byYear, type Talk } from './talk';

const t = (s: string) => ({ es: s, en: s });

describe('shared content rules', () => {
  it('recognizes placeholders', () => {
    expect(isPlaceholder('TODO: x')).toBe(true);
    expect(isPlaceholder('  TODO')).toBe(true);
    expect(isPlaceholder('TODOS los días')).toBe(false);
    expect(isPlaceholder(null)).toBe(false);
  });
  it('validates ISO dates', () => {
    expect(isoDate('2026-12-03')).toBe('2026-12-03');
    expect(() => isoDate('3/12/2026')).toThrow(/ISO/);
  });
});

describe('news', () => {
  const n = (d: string) => ({ date: isoDate(d), text: t(d), ref: null });
  it('returns the n most recent items, newest first', () => {
    const items = [n('2025-01-01'), n('2026-03-01'), n('2024-06-01'), n('2026-01-15')];
    expect(latest(items, 2).map((i) => i.date)).toEqual(['2026-03-01', '2026-01-15']);
    expect(latest(items, 0)).toEqual([]);
  });
});

describe('mentoring', () => {
  const s = (name: string, role: Student['role']): Student =>
    ({ name, role, period: '2026', topic: t(''), repo: null, photo: null });
  it('groups by role, thesis students first, skipping empty roles', () => {
    const g = groupByRole([s('a', 'ayudante'), s('b', 'tesista'), s('c', 'ayudante')]);
    expect(g.map((x) => [x.role, x.students.length])).toEqual([['tesista', 1], ['ayudante', 2]]);
  });
});

describe('research', () => {
  const p = (id: string, status: Project['status']): Project => ({ id, title: t(id), status, summary: t(''), links: [] });
  it('features the first project and lists active ones before finished', () => {
    const r = featured([p('main', 'active'), p('old', 'finished'), p('new', 'active')]);
    expect(r.main?.id).toBe('main');
    expect(r.others.map((x) => x.id)).toEqual(['new', 'old']);
    expect(featured([]).main).toBeNull();
  });
});

describe('publications', () => {
  const pub = (title: string, year: number | null, doi: string | null = null): Publication =>
    ({ key: title, type: 'article', title, authors: [], year, venue: '', doi, url: 'https://x.org' });
  it('groups by year (newest first, undated last) and sorts titles', () => {
    const g = groupByYear([pub('b', 2024), pub('a', 2024), pub('z', null), pub('c', 2026)]);
    expect(g.map((x) => x.year)).toEqual([2026, 2024, null]);
    expect(g[1]!.items.map((x) => x.title)).toEqual(['a', 'b']);
  });
  it('prefers the DOI resolver as canonical link', () => {
    expect(publicationHref(pub('a', 2024, '10.1/x'))).toBe('https://doi.org/10.1/x');
    expect(publicationHref(pub('a', 2024))).toBe('https://x.org');
  });
});

describe('talks', () => {
  it('sorts newest first with unknown years last', () => {
    const k = (year: Talk['year'], title: string): Talk => ({ year, title, event: '', url: null });
    expect(byYear([k(2022, 'a'), k('TODO', 'b'), k(2025, 'c')]).map((x) => x.title)).toEqual(['c', 'a', 'b']);
  });
});

describe('profile', () => {
  it('lists existing links in a stable order', () => {
    const p = { links: { linkedin: 'l', github: 'g' } } as unknown as Profile;
    expect(profileLinks(p).map((l) => l.kind)).toEqual(['github', 'linkedin']);
  });
});
