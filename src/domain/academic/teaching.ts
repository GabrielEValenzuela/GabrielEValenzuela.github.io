import type { Localized } from '../shared/i18n';

export interface Course {
  /** Official course code (may be a placeholder). */
  readonly code: string;
  readonly name: Localized;
  readonly institution: string;
  readonly term: string;
  readonly role: Localized;
  /** Course materials or official page. */
  readonly url: string | null;
}
