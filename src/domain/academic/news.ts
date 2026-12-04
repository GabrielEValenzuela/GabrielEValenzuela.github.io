import type { Localized } from '../shared/i18n';
import type { IsoDate, Reference } from '../shared/content';

export interface NewsItem {
  readonly date: IsoDate;
  readonly text: Localized;
  readonly ref: Reference | null;
}

/** Most recent first; ties keep their original order. */
export function byNewest(items: readonly NewsItem[]): NewsItem[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

export function latest(items: readonly NewsItem[], n: number): NewsItem[] {
  return byNewest(items).slice(0, Math.max(0, n));
}
