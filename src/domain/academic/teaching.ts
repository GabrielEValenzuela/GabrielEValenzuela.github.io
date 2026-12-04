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
