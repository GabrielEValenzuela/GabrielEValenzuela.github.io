import type { Lang } from '../domain/shared/i18n';
import type { Period, YearMonth } from '../domain/academic/cv';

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

const MONTHS: Record<Lang, readonly string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
const PRESENT: Record<Lang, string> = { es: 'presente', en: 'present' };

const formatYearMonth = ({ year, month }: YearMonth, lang: Lang) =>
  month === null ? `${year}` : `${MONTHS[lang][month - 1]} ${year}`;

/**
 * CV period for the margin column: "2019–2022", "dic 2025 – presente" / "Dec 2025 – present".
 * Ranges with months get spaced dashes so they can wrap inside the narrow column.
 */
export function formatPeriod({ from, to }: Period, lang: Lang): string {
  const start = formatYearMonth(from, lang);
  if (to === null) return start;
  const end = to === 'present' ? PRESENT[lang] : formatYearMonth(to, lang);
  if (start === end) return start;
  const bare = from.month === null && (to === 'present' || to.month === null);
  return bare ? `${start}–${end}` : `${start} – ${end}`;
}
