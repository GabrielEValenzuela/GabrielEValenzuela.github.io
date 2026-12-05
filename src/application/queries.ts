/**
 * Application layer: the questions each page asks, answered with domain rules.
 * It depends only on ports, so any adapter (YAML today, a CMS tomorrow, an
 * in-memory fake in tests) can back it.
 */
import type { AcademicRecordRepository, HeroNetSource } from './ports';
import { groupByKind } from '../domain/academic/mentoring';
import { featured } from '../domain/academic/research';
import { foldVersions, groupByYear } from '../domain/academic/publication';
import { profileLinks } from '../domain/academic/profile';
import { byYear } from '../domain/academic/talk';
import { byTenure, newestFirst } from '../domain/academic/teaching';

export function createQueries(record: AcademicRecordRepository, hero: HeroNetSource) {
  return {
    getProfile: () => record.profile(),
    getProfileLinks: () => profileLinks(record.profile()),
    getTeaching: () => byTenure(record.courses()),
    getTeachingResources: () => newestFirst(record.teachingResources()),
    getResearch: () => featured(record.projects()),
    getMentorshipsByKind: () => groupByKind(record.mentorships()),
    getPublicationsByYear: () => groupByYear(foldVersions(record.publications())),
    getTalks: () => byYear(record.talks()),
    getCv: () => record.cv(),
    getHeroNet: () => hero.heroNet(),
  };
}

export type Queries = ReturnType<typeof createQueries>;
