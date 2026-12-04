/**
 * Content-completeness rules shared by every context.
 * Text the owner has not provided yet is stored as "TODO: …" so it renders
 * as a visible placeholder instead of silently disappearing.
 */
export const isPlaceholder = (value: unknown): boolean =>
  typeof value === 'string' && /^\s*TODO\b/.test(value);

/** Calendar date in ISO format (YYYY-MM-DD). */
export type IsoDate = string & { readonly __brand: 'IsoDate' };

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isoDate(value: string): IsoDate {
  if (!ISO_DATE.test(value)) throw new Error(`Invalid ISO date "${value}" (expected YYYY-MM-DD)`);
  return value as IsoDate;
}

/** Areas of the academic record. The UI maps each one to a page. */
export const SECTIONS = ['home', 'research', 'publications', 'teaching', 'students', 'cv'] as const;
export type Section = (typeof SECTIONS)[number];

/** Where a piece of content points: another area of the record, or an external URL. */
export type Reference = { readonly section: Section } | { readonly url: string };
