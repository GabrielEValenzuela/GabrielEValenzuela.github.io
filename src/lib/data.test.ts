import { describe, expect, it } from 'vitest';
import { cv, formatDate, isLink, isTodo, news, profile, projects, publications, students, teaching } from './data';

describe('src/data loads and validates', () => {
  it('parses every data file', () => {
    expect(profile.name).toBe('Gabriel E. Valenzuela');
    expect(news.length).toBeGreaterThan(0);
    expect(teaching.length).toBeGreaterThan(0);
    expect(students.length).toBeGreaterThan(0);
    expect(projects[0]?.id).toBe('petrinet-studio');
    expect(cv.sections.length).toBeGreaterThan(0);
    expect(Array.isArray(publications)).toBe(true);
  });

  it('sorts news newest first', () => {
    const dates = news.map((n) => n.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('helpers', () => {
  it('detects placeholders and usable links', () => {
    expect(isTodo('TODO: x')).toBe(true);
    expect(isLink('TODO:')).toBe(false);
    expect(isLink('https://a.b')).toBe(true);
    expect(isLink('/docencia')).toBe(true);
    expect(isLink('ftp://x')).toBe(false);
  });

  it('formats dates per locale', () => {
    expect(formatDate('2026-12-03', 'en')).toBe('03 Dec 2026');
    expect(formatDate('2026-12-03', 'es')).toBe('03 dic 2026');
  });
});
