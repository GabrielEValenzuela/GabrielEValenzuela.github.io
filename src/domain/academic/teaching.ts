import type { Localized } from '../shared/i18n';

export interface Course {
  readonly name: Localized;
  readonly institution: string;
  readonly role: Localized;
  /** Official course program (syllabus). */
  readonly program: string | null;
  /** Course materials (repository, classroom, slides). */
  readonly materials: string | null;
}

/** Material outside the regular courses: seminars, short courses, workshops. */
export interface TeachingResource {
  readonly year: number;
  readonly title: Localized;
  readonly url: string;
}

export const newestFirst = (items: readonly TeachingResource[]): TeachingResource[] =>
  [...items].sort((a, b) => b.year - a.year);
