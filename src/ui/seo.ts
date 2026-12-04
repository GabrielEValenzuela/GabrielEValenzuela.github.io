import { isLink, isTodo, profile, type Lang } from './data';

/** JSON-LD Person for the home page. Only real (non-TODO) links are emitted. */
export function personJsonLd(lang: Lang, siteUrl: string) {
  const sameAs = Object.values(profile.links).filter(isLink);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    alternateName: profile.short,
    url: siteUrl,
    jobTitle: profile.roles[0]![lang],
    affiliation: profile.affiliations
      .filter((a) => isLink(a.url))
      .map((a) => ({ '@type': 'CollegeOrUniversity', name: a.name, url: a.url })),
    knowsAbout: profile.interests.map((i) => i[lang]),
    ...(isTodo(profile.email) ? {} : { email: profile.email }),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
