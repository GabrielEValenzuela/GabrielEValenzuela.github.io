import type { Localized } from '../shared/i18n';

/**
 * Supervised student work. One mentorship can involve several students
 * (e.g. a thesis written by two).
 */
export const MENTORING_KINDS = ['thesis', 'research-assistant', 'teaching-assistant'] as const;
export type MentoringKind = (typeof MENTORING_KINDS)[number];
export type MentoringStatus = 'active' | 'finished';

export interface Mentee {
  readonly name: string;
  readonly github: string | null;
  readonly linkedin: string | null;
}

export interface Mentorship {
  readonly kind: MentoringKind;
  readonly students: readonly Mentee[];
  /** Thesis title or work topic; null when not defined yet. */
  readonly topic: Localized | null;
  /** Gabi's role: Director, Asesor, … */
  readonly role: Localized;
  /** The students' degree programme, when known. */
  readonly degree: Localized | null;
  readonly period: string;
  readonly status: MentoringStatus;
}

/** Thesis supervision first, then assistants; within a kind, ongoing work first. */
export function groupByKind(items: readonly Mentorship[]): { kind: MentoringKind; items: Mentorship[] }[] {
  return MENTORING_KINDS.map((kind) => ({
    kind,
    items: items
      .filter((m) => m.kind === kind)
      .sort((a, b) => Number(a.status === 'finished') - Number(b.status === 'finished')),
  })).filter((g) => g.items.length > 0);
}
