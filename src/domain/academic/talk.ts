import type { Lang } from '../shared/i18n';

/** A conference talk. Titles stay in the language the talk was given in. */
export interface Talk {
  /** Year given, or a placeholder when unknown. */
  readonly year: number | string;
  readonly title: string;
  readonly language: Lang;
  readonly event: string;
  readonly url: string | null;
}

/** Newest first; talks without a known year go last. */
export function byYear(talks: readonly Talk[]): Talk[] {
  const y = (t: Talk) => (typeof t.year === 'number' ? t.year : -Infinity);
  return [...talks].sort((a, b) => y(b) - y(a));
}
