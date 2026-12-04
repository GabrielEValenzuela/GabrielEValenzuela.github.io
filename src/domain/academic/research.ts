import type { Localized } from '../shared/i18n';

export type ProjectStatus = 'active' | 'finished';

export interface Project {
  readonly id: string;
  readonly title: Localized;
  readonly status: ProjectStatus;
  readonly summary: Localized;
  readonly links: readonly { readonly label: Localized; readonly url: string | null }[];
}

/** The first project in the record is the featured one; the rest follow, active first. */
export function featured(projects: readonly Project[]): { main: Project | null; others: Project[] } {
  const [main = null, ...rest] = projects;
  const others = [...rest].sort((a, b) => Number(a.status === 'finished') - Number(b.status === 'finished'));
  return { main, others };
}
