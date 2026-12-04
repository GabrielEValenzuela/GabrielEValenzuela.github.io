import { describe, expect, it } from 'vitest';
import { cv, courses, load, news, profile, projects, publications, students, talks } from './repository';
import { coursesSchema, newsSchema, profileSchema, studentsSchema } from './schemas';

describe('content repository (real src/data files)', () => {
  it('loads every file into domain objects', () => {
    expect(profile.name).toBe('Gabriel E. Valenzuela');
    expect(news.length).toBeGreaterThan(0);
    expect(courses.length).toBeGreaterThan(0);
    expect(students.length).toBeGreaterThan(0);
    expect(projects[0]?.id).toBe('petrinet-studio');
    expect(cv.length).toBeGreaterThan(0);
    expect(publications.length).toBeGreaterThan(0);
    expect(talks.length).toBeGreaterThan(0);
  });

  it('drops placeholder links but keeps real ones', () => {
    expect(profile.links.github).toBe('https://github.com/GabrielEValenzuela');
    expect(profile.links.orcid).toBeUndefined();
    expect(profile.photo).toBeNull();
    expect(profile.affiliations.find((a) => a.short === 'LAC')?.url).toBeNull();
  });
});

describe('boundary validation', () => {
  const yaml = (o: unknown) => JSON.stringify(o); // JSON is valid YAML

  it('rejects malformed dates and unknown references with the file name', () => {
    expect(() => load('news.yaml', yaml([{ date: '3/12/2026', es: 'a', en: 'b' }]), newsSchema))
      .toThrow(/news\.yaml[\s\S]*0\.date/);
    expect(() => load('news.yaml', yaml([{ date: '2026-12-03', es: 'a', en: 'b', link: 'nowhere' }]), newsSchema))
      .toThrow(/neither a section/);
  });

  it('maps news links to section or URL references', () => {
    const [a, b] = load('news.yaml', yaml([
      { date: '2026-01-01', es: 'a', en: 'a', link: 'research' },
      { date: '2026-01-02', es: 'b', en: 'b', link: 'https://x.org' },
    ]), newsSchema);
    expect(a!.ref).toEqual({ section: 'research' });
    expect(b!.ref).toEqual({ url: 'https://x.org' });
  });

  it('requires both languages and known student roles', () => {
    expect(() => load('teaching.yaml', yaml([{ code: 'x', name: { es: 'a' }, institution: 'i', term: 't', role: { es: 'r', en: 'r' } }]), coursesSchema))
      .toThrow(/name\.en/);
    expect(() => load('students.yaml', yaml([{ name: 'n', role: 'postdoc', period: 'p', topic: { es: 'a', en: 'b' } }]), studentsSchema))
      .toThrow(/role/);
  });

  it('rejects links that are not URLs and invalid e-mails', () => {
    const base = { name: 'n', short: 's', headline: { es: 'a', en: 'b' }, roles: [{ es: 'a', en: 'b' }], affiliations: [], bio: { es: 'a', en: 'b' } };
    expect(() => load('profile.yaml', yaml({ ...base, email: 'nope' }), profileSchema)).toThrow(/e-mail/);
    expect(() => load('profile.yaml', yaml({ ...base, affiliations: [{ name: 'a', short: 'a', url: 'ftp://x' }] }), profileSchema)).toThrow(/URL/);
  });
});
