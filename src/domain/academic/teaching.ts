import type { Localized } from '../shared/i18n';

export interface Course {
  readonly name: Localized;
  readonly institution: string;
  readonly role: Localized;
  /** First year taught; null when not recorded. */
  readonly since: number | null;
  /** Last year taught; null while still teaching it. */
  readonly until: number | null;
  /** Official course program (syllabus). */
  readonly program: string | null;
  /** Course materials (repository, classroom, slides). */
  readonly materials: string | null;
}

export const isCurrent = (c: Course): boolean => c.until === null;

/** Courses taught now (in record order) and earlier ones (most recent first). */
export function byTenure(courses: readonly Course[]): { current: Course[]; past: Course[] } {
  return {
    current: courses.filter(isCurrent),
    past: courses.filter((c) => !isCurrent(c)).sort((a, b) => (b.until ?? 0) - (a.until ?? 0)),
  };
}

/** Material outside the regular courses: seminars, short courses, workshops. */
export interface TeachingResource {
  readonly year: number;
  readonly title: Localized;
  readonly url: string;
}

export const newestFirst = (items: readonly TeachingResource[]): TeachingResource[] =>
  [...items].sort((a, b) => b.year - a.year);
