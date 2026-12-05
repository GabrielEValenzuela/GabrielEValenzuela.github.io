import { describe, expect, it } from 'vitest';
import { createYamlRecordRepository, load } from './yaml-record-repository';
import { coursesSchema, mentorshipsSchema, profileSchema } from './schemas';

describe('YAML record repository (real src/data files)', () => {
  const repo = createYamlRecordRepository();
  const profile = repo.profile();
  it('loads every file into domain objects', () => {
    expect(profile.name).toBe('Gabriel Valenzuela');
    expect(repo.courses().length).toBeGreaterThan(0);
    expect(repo.mentorships().length).toBeGreaterThan(0);
    expect(repo.projects()[0]?.id).toBe('petrinet-studio');
    expect(repo.cv().sections.length).toBeGreaterThan(0);
    expect(repo.cv().summary.es).not.toMatch(/asado|tereré|fernet/i);
    expect(repo.publications().every((p) => p.language)).toBe(true);
    expect(repo.talks().length).toBeGreaterThan(0);
    expect(repo.teachingResources().length).toBeGreaterThan(0);
  });

  it('drops placeholder links but keeps real ones', () => {
    expect(profile.links.github).toBe('https://github.com/GabrielEValenzuela');
    expect(profile.links.scholar).toBeUndefined();
    expect(profile.links.orcid).toBe('https://orcid.org/0009-0009-1508-3260');
    expect(profile.affiliations.find((a) => a.short === 'LAC')?.url).toBeNull();
  });
});

describe('boundary validation', () => {
  const yaml = (o: unknown) => JSON.stringify(o); // JSON is valid YAML

  it('requires both languages and known mentoring kinds', () => {
    expect(() =>
      load('teaching.yaml', yaml([{ name: { es: 'a' }, institution: 'i', role: { es: 'r', en: 'r' } }]), coursesSchema),
    ).toThrow(/name\.en/);
    const course = { name: { es: 'a', en: 'a' }, institution: 'i', role: { es: 'r', en: 'r' } };
    expect(() => load('teaching.yaml', yaml([{ ...course, since: 2026, until: 2025 }]), coursesSchema)).toThrow(
      /until/,
    );
    expect(load('teaching.yaml', yaml([course]), coursesSchema)[0]).toMatchObject({ since: null, until: null });
    const m = { status: 'active', period: 2026, role: { es: 'a', en: 'a' }, students: [{ name: 'n' }] };
    expect(() => load('students.yaml', yaml([{ ...m, kind: 'postdoc' }]), mentorshipsSchema)).toThrow(/kind/);
    expect(() => load('students.yaml', yaml([{ ...m, kind: 'thesis', students: [] }]), mentorshipsSchema)).toThrow(
      /students/,
    );
    expect(load('students.yaml', yaml([{ ...m, kind: 'thesis' }]), mentorshipsSchema)[0]!.period).toBe('2026');
  });

  it('rejects links that are not URLs and invalid e-mails', () => {
    const base = {
      name: 'n',
      short: 's',
      headline: { es: 'a', en: 'b' },
      roles: [{ es: 'a', en: 'b' }],
      affiliations: [],
      bio: { es: 'a', en: 'b' },
    };
    expect(() => load('profile.yaml', yaml({ ...base, email: 'nope' }), profileSchema)).toThrow(/e-mail/);
    expect(() =>
      load('profile.yaml', yaml({ ...base, affiliations: [{ name: 'a', short: 'a', url: 'ftp://x' }] }), profileSchema),
    ).toThrow(/URL/);
  });
});
