/**
 * Ports: what the application needs from the outside world, in domain terms.
 * Infrastructure adapters implement them; the composition root wires them.
 */
import type { Localized } from '../domain/shared/i18n';
import type { Profile } from '../domain/academic/profile';
import type { Course, TeachingResource } from '../domain/academic/teaching';
import type { Mentorship } from '../domain/academic/mentoring';
import type { Project } from '../domain/academic/research';
import type { Publication } from '../domain/academic/publication';
import type { Talk } from '../domain/academic/talk';
import type { Cv } from '../domain/academic/cv';
import type { Net } from '../domain/petri/net';

/** Source of the academic record (profile, teaching, research, publications, CV). */
export interface AcademicRecordRepository {
  profile(): Profile;
  courses(): readonly Course[];
  teachingResources(): readonly TeachingResource[];
  mentorships(): readonly Mentorship[];
  projects(): readonly Project[];
  publications(): readonly Publication[];
  talks(): readonly Talk[];
  cv(): Cv;
}

/** Where a node's label sits relative to it. */
export type LabelSide = 'above' | 'below' | 'left' | 'right';

/** One hand-authored drawing of the hero net. */
export interface HeroLayout {
  readonly viewBox: readonly [number, number, number, number];
  readonly bars: 'horizontal' | 'vertical';
  readonly fontSize: number;
  /** Node centres; `label` says where a node's label goes (unlabelled nodes omit it). */
  readonly nodes: Readonly<Record<string, { x: number; y: number; label?: LabelSide }>>;
  /** Orthogonal arc routes keyed "from>to": the corners between the two nodes. */
  readonly routes: Readonly<Record<string, readonly (readonly [number, number])[]>>;
}

/** The hero Petri net: its model plus what is needed to draw it. */
export interface HeroFigure {
  /** How many philosophers sit at the table. */
  readonly philosophers: number;
  readonly net: Net;
  /** Labels for the nodes that carry one. */
  readonly labels: Readonly<Partial<Record<string, Localized>>>;
  readonly layouts: { readonly wide: HeroLayout; readonly tall: HeroLayout };
}

export interface HeroNetSource {
  heroNet(): HeroFigure;
}
