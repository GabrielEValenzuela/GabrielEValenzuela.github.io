import { describe, expect, it } from 'vitest';
import { personJsonLd } from './seo';
import type { Profile } from '../domain/academic/profile';

const t = (s: string) => ({ es: `${s}-es`, en: `${s}-en` });
const profile: Profile = {
  name: 'Ada Lovelace',
  short: 'Ada',
  headline: t('headline'),
  roles: [t('role')],
  affiliations: [
    { name: 'Uni', short: 'U', url: 'https://u.edu' },
    { name: 'Lab', short: 'L', url: null },
  ],
  email: 'ada@u.edu',
  links: { github: 'https://github.com/ada' },
  bio: t('bio'),
  interests: [t('interest')],
};

describe('JSON-LD Person', () => {
  it('describes the person in the page language with only real links', () => {
    const ld = personJsonLd(profile, 'en', 'https://site/en/');
    expect(ld).toMatchObject({
      '@type': 'Person',
      name: 'Ada Lovelace',
      url: 'https://site/en/',
      jobTitle: 'role-en',
      description: 'headline-en',
      knowsAbout: ['interest-en'],
      email: 'mailto:ada@u.edu',
      sameAs: ['https://github.com/ada'],
    });
    expect(ld.affiliation).toEqual([{ '@type': 'CollegeOrUniversity', name: 'Uni', url: 'https://u.edu' }]);
  });

  it('omits email and sameAs when there are none', () => {
    const ld = personJsonLd({ ...profile, email: null, links: {} }, 'es', 'https://site/');
    expect(ld).not.toHaveProperty('email');
    expect(ld).not.toHaveProperty('sameAs');
  });
});
