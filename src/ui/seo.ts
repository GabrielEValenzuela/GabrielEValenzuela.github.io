import type { Lang } from '../domain/shared/i18n';
import type { Profile } from '../domain/academic/profile';

/** JSON-LD Person for the home page. Only real (non-placeholder) data is emitted. */
export function personJsonLd(profile: Profile, lang: Lang, url: string) {
  const sameAs = Object.values(profile.links);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.short,
    url,
    jobTitle: profile.roles[0]![lang],
    description: profile.headline[lang],
    affiliation: profile.affiliations
      .filter((a) => a.url)
      .map((a) => ({ '@type': 'CollegeOrUniversity', name: a.name, url: a.url })),
    knowsAbout: profile.interests.map((i) => i[lang]),
    ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
