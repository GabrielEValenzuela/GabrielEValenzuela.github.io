import type { Localized } from '../shared/i18n';

export interface CvEntry {
  readonly when: string;
  readonly title: Localized;
  readonly where: string;
  readonly detail: Localized | null;
}

export interface Cv {
  /** Professional summary for recruiters: factual, no personal remarks. */
  readonly summary: Localized;
  readonly sections: readonly CvSection[];
}

export interface CvSection {
  readonly id: string;
  readonly title: Localized;
  readonly entries: readonly CvEntry[];
}
