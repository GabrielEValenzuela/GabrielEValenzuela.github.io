import type { Lang } from '../domain/shared/i18n';

/** Compact, language-aware date for the margin column: "03 dic 2026" / "03 Dec 2026". */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  const parts = new Intl.DateTimeFormat(lang === 'es' ? 'es-AR' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(y!, m! - 1, d!)));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')} ${get('month').replace('.', '')} ${get('year')}`;
}

/**
 * Years a course was taught: "desde 2024" / "since 2024" while ongoing,
 * "2025" for a single year, "2024–2025" for a range; null when unknown.
 */
export function formatTenure(since: number | null, until: number | null, lang: Lang): string | null {
  if (until === null) return since === null ? null : `${lang === 'es' ? 'desde' : 'since'} ${since}`;
  return since === null || since === until ? `${until}` : `${since}–${until}`;
}
