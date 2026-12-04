/**
 * Adapter: implements the AcademicRecordRepository port over the files in
 * src/data (YAML + BibTeX). Content is validated once, at build time; invalid
 * data fails the build with the file name and the offending field.
 */
import { parse as parseYaml } from 'yaml';
import type { z } from 'astro/zod';
import profileRaw from '../../data/profile.yaml?raw';
import teachingRaw from '../../data/teaching.yaml?raw';
import resourcesRaw from '../../data/resources.yaml?raw';
import mentorshipsRaw from '../../data/mentorships.yaml?raw';
import projectsRaw from '../../data/projects.yaml?raw';
import talksRaw from '../../data/talks.yaml?raw';
import cvRaw from '../../data/cv.yaml?raw';
import bibRaw from '../../data/publications.bib?raw';
import type { AcademicRecordRepository } from '../../application/ports';
import { parseBibtex } from '../bibtex/parse';
import {
  coursesSchema,
  cvSchema,
  mentorshipsSchema,
  profileSchema,
  projectsSchema,
  resourcesSchema,
  talksSchema,
} from './schemas';

/** Parses YAML and validates it; errors name the file and the offending path. */
export function load<S extends z.ZodType>(file: string, raw: string, schema: S): z.output<S> {
  const result = schema.safeParse(parseYaml(raw) ?? []);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
    throw new Error(`[content] src/data/${file} is invalid:\n${issues}`);
  }
  return result.data;
}

export function createYamlRecordRepository(): AcademicRecordRepository {
  const profile = load('profile.yaml', profileRaw, profileSchema);
  const courses = load('teaching.yaml', teachingRaw, coursesSchema);
  const resources = load('resources.yaml', resourcesRaw, resourcesSchema);
  const mentorships = load('mentorships.yaml', mentorshipsRaw, mentorshipsSchema);
  const projects = load('projects.yaml', projectsRaw, projectsSchema);
  const talks = load('talks.yaml', talksRaw, talksSchema);
  const cv = load('cv.yaml', cvRaw, cvSchema);
  const publications = parseBibtex(bibRaw);
  return {
    profile: () => profile,
    courses: () => courses,
    teachingResources: () => resources,
    mentorships: () => mentorships,
    projects: () => projects,
    publications: () => publications,
    talks: () => talks,
    cv: () => cv,
  };
}
