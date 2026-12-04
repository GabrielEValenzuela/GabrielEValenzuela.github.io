import type { Localized } from '../shared/i18n';

export interface CvEntry {
  readonly when: string;
  readonly title: Localized;
  readonly where: string;
  readonly detail: Localized | null;
}

export interface CvSection {
  readonly id: string;
  readonly title: Localized;
  readonly entries: readonly CvEntry[];
}
