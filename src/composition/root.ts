/**
 * Composition root: the only module that knows both the application and the
 * concrete adapters. Pages and views import the use cases from here.
 */
import { createQueries } from '../application/queries';
import { createYamlRecordRepository } from '../infrastructure/content/yaml-record-repository';
import { createJsonHeroSource } from '../infrastructure/petri/json-hero-source';

export const {
  getProfile,
  getProfileLinks,
  getTeaching,
  getTeachingResources,
  getResearch,
  getMentorshipsByKind,
  getPublicationsByYear,
  getTalks,
  getCv,
  getHeroNet,
} = createQueries(createYamlRecordRepository(), createJsonHeroSource());
