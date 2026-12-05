import type { Localized } from '../shared/i18n';

/** A point in a career: a year, optionally narrowed to a month (1–12). */
export interface YearMonth {
  readonly year: number;
  readonly month: number | null;
}

/** When something happened: a single point (`to` null), a closed range, or a range still running. */
export interface Period {
  readonly from: YearMonth;
  readonly to: YearMonth | 'present' | null;
}

/** True when `a` does not come after `b`; a bare year counts as its first month. */
export const notAfter = (a: YearMonth, b: YearMonth): boolean =>
  a.year * 12 + (a.month ?? 1) <= b.year * 12 + (b.month ?? 12);

export interface CvEntry {
  /** Null for timeless entries (skills, memberships). */
  readonly period: Period | null;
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
