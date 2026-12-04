/**
 * Content repository: reads src/data/*, validates it at the boundary and
 * exposes domain objects. Runs at build time only (no client code imports it).
 */
import { parse as parseYaml } from 'yaml';
import type { z } from 'astro/zod';
import profileRaw from '../../data/profile.yaml?raw';
import newsRaw from '../../data/news.yaml?raw';
import teachingRaw from '../../data/teaching.yaml?raw';
import studentsRaw from '../../data/students.yaml?raw';
import projectsRaw from '../../data/projects.yaml?raw';
import cvRaw from '../../data/cv.yaml?raw';
import talksRaw from '../../data/talks.yaml?raw';
import bibRaw from '../../data/publications.bib?raw';
import { parseBibtex } from '../bibtex/parse';
import {
  coursesSchema, cvSchema, newsSchema, profileSchema, projectsSchema, studentsSchema, talksSchema,
} from './schemas';
import type { Profile } from '../../domain/academic/profile';
import type { NewsItem } from '../../domain/academic/news';
import type { Course } from '../../domain/academic/teaching';
import type { Student } from '../../domain/academic/mentoring';
import type { Project } from '../../domain/academic/research';
import type { Publication } from '../../domain/academic/publication';
import type { CvSection } from '../../domain/academic/cv';
import type { Talk } from '../../domain/academic/talk';

/** Parses YAML and validates it; errors name the file and the offending path. */
export function load<S extends z.ZodType>(file: string, raw: string, schema: S): z.output<S> {
  const result = schema.safeParse(parseYaml(raw) ?? []);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
    throw new Error(`[content] src/data/${file} is invalid:\n${issues}`);
  }
  return result.data;
}

export const profile: Profile = load('profile.yaml', profileRaw, profileSchema);
export const news: readonly NewsItem[] = load('news.yaml', newsRaw, newsSchema);
export const courses: readonly Course[] = load('teaching.yaml', teachingRaw, coursesSchema);
export const students: readonly Student[] = load('students.yaml', studentsRaw, studentsSchema);
export const projects: readonly Project[] = load('projects.yaml', projectsRaw, projectsSchema);
export const cv: readonly CvSection[] = load('cv.yaml', cvRaw, cvSchema).sections;
export const publications: readonly Publication[] = parseBibtex(bibRaw);
export const talks: readonly Talk[] = load('talks.yaml', talksRaw, talksSchema);
