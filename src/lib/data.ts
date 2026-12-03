/**
 * Typed loaders for src/data/*. Every page reads content from here.
 * Validation is deliberately small: a missing required field fails the build.
 */
import { parse } from 'yaml';
import profileRaw from '../data/profile.yaml?raw';
import newsRaw from '../data/news.yaml?raw';
import teachingRaw from '../data/teaching.yaml?raw';
import studentsRaw from '../data/students.yaml?raw';
import projectsRaw from '../data/projects.yaml?raw';
import cvRaw from '../data/cv.yaml?raw';
import bibRaw from '../data/publications.bib?raw';
import { groupByYear, parseBibtex, type BibEntry } from './bib';

export type Lang = 'es' | 'en';
export type Localized = Record<Lang, string>;

export interface Profile {
  name: string;
  short: string;
  photo: string;
  email: string;
  roles: Localized[];
  affiliations: { name: string; short: string; url: string }[];
  links: Partial<Record<'github' | 'orcid' | 'scholar' | 'linkedin', string>>;
  bio: Localized;
  interests: Localized[];
}

export interface NewsItem { date: string; es: string; en: string; link?: string }
export interface Course {
  code: string; name: Localized; institution: string; semester: string; role: Localized; link: string;
}
export type StudentRole = 'adscripto' | 'ayudante' | 'tesista';
export interface Student {
  name: string; role: StudentRole; period: string; topic: Localized; repo?: string | null; photo?: string | null;
}
export interface Project {
  id: string; title: string; status: 'active' | 'finished'; summary: Localized;
  links: { label: Localized; url: string }[];
}
export interface CvItem { when: string; title: Localized; where: string; detail?: Localized }
export interface Cv { sections: { id: string; title: Localized; items: CvItem[] }[] }

/** A value still marked as placeholder content. */
export const isTodo = (v: unknown): boolean => typeof v === 'string' && v.trim().startsWith('TODO');
/** A usable link (absolute URL, site path or mailto), not a placeholder. */
export const isLink = (v: unknown): v is string =>
  typeof v === 'string' && !isTodo(v) && /^(https?:\/\/|\/|mailto:)/.test(v);

function need<T>(value: T | undefined | null, where: string): T {
  if (value === undefined || value === null || (value as unknown) === '') {
    throw new Error(`[data] Missing required field: ${where}`);
  }
  return value;
}

function localized(v: unknown, where: string): Localized {
  const o = need(v as Partial<Localized> | undefined, where);
  return { es: need(o.es, `${where}.es`), en: need(o.en, `${where}.en`) };
}

function list<T>(raw: string, file: string): T[] {
  const data = parse(raw) ?? [];
  if (!Array.isArray(data)) throw new Error(`[data] ${file} must be a YAML list`);
  return data as T[];
}

export const profile: Profile = (() => {
  const p = parse(profileRaw) as Profile;
  need(p.name, 'profile.name');
  localized(p.bio, 'profile.bio');
  p.roles.forEach((r, i) => localized(r, `profile.roles[${i}]`));
  return p;
})();

export const news: NewsItem[] = list<NewsItem>(newsRaw, 'news.yaml')
  .map((n, i) => {
    need(n.es, `news[${i}].es`);
    need(n.en, `news[${i}].en`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(n.date))) throw new Error(`[data] news[${i}].date must be YYYY-MM-DD`);
    return { ...n, date: String(n.date) };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const teaching: Course[] = list<Course>(teachingRaw, 'teaching.yaml').map((c, i) => {
  localized(c.name, `teaching[${i}].name`);
  localized(c.role, `teaching[${i}].role`);
  return c;
});

export const students: Student[] = list<Student>(studentsRaw, 'students.yaml').map((s, i) => {
  need(s.name, `students[${i}].name`);
  if (!['adscripto', 'ayudante', 'tesista'].includes(s.role)) {
    throw new Error(`[data] students[${i}].role must be adscripto | ayudante | tesista`);
  }
  localized(s.topic, `students[${i}].topic`);
  return s;
});

export const projects: Project[] = list<Project>(projectsRaw, 'projects.yaml').map((p, i) => {
  need(p.title, `projects[${i}].title`);
  localized(p.summary, `projects[${i}].summary`);
  return { ...p, links: p.links ?? [] };
});

export const cv: Cv = (() => {
  const c = parse(cvRaw) as Cv;
  need(c?.sections, 'cv.sections');
  return c;
})();

export const publications: BibEntry[] = parseBibtex(bibRaw);
export const publicationsByYear = groupByYear(publications);

/** Compact, language-aware date for the margin index: "03 dic 2026" / "03 Dec 2026". */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  const parts = new Intl.DateTimeFormat(lang === 'es' ? 'es-AR' : 'en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(y!, m! - 1, d!)));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('day')} ${get('month').replace('.', '')} ${get('year')}`;
}
