import type { Localized } from '../shared/i18n';

/** Thesis students first: they are the longest, most visible collaborations. */
export const STUDENT_ROLES = ['tesista', 'adscripto', 'ayudante'] as const;
export type StudentRole = (typeof STUDENT_ROLES)[number];

export interface Student {
  readonly name: string;
  readonly role: StudentRole;
  readonly period: string;
  readonly topic: Localized;
  readonly repo: string | null;
  readonly photo: string | null;
}

export function groupByRole(students: readonly Student[]): { role: StudentRole; students: Student[] }[] {
  return STUDENT_ROLES
    .map((role) => ({ role, students: students.filter((s) => s.role === role) }))
    .filter((g) => g.students.length > 0);
}
