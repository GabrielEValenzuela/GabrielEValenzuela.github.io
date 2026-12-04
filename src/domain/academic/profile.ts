import type { Localized } from '../shared/i18n';

export const PROFILE_LINKS = ['github', 'researchgate', 'orcid', 'scholar', 'linkedin'] as const;
export type ProfileLinkKind = (typeof PROFILE_LINKS)[number];

export interface Affiliation {
  readonly name: string;
  readonly short: string;
  readonly url: string | null;
}

export interface Profile {
  readonly name: string;
  readonly short: string;
  /** One sentence: what this person does, for whom. Shown in the hero. */
  readonly headline: Localized;
  readonly roles: readonly Localized[];
  readonly affiliations: readonly Affiliation[];
  readonly email: string | null;
  readonly photo: string | null;
  /** Only links that exist; placeholders are dropped at the boundary. */
  readonly links: Readonly<Partial<Record<ProfileLinkKind, string>>>;
  readonly bio: Localized;
  readonly interests: readonly Localized[];
}

/** Public profiles in a stable, meaningful order (code, papers, identifiers, network). */
export function profileLinks(p: Profile): { kind: ProfileLinkKind; url: string }[] {
  return PROFILE_LINKS.flatMap((kind) => (p.links[kind] ? [{ kind, url: p.links[kind]! }] : []));
}
