/**
 * Application layer: the questions each page asks, answered with domain rules
 * over the content repository. Views depend on this module, never on infrastructure.
 */
import * as content from '../infrastructure/content/repository';
import { hero } from '../infrastructure/petri/hero';
import { latest } from '../domain/academic/news';
import { groupByRole } from '../domain/academic/mentoring';
import { featured } from '../domain/academic/research';
import { groupByYear } from '../domain/academic/publication';
import { profileLinks } from '../domain/academic/profile';
import { byYear } from '../domain/academic/talk';

export const HOME_NEWS_COUNT = 5;

export const getProfile = () => content.profile;
export const getProfileLinks = () => profileLinks(content.profile);
export const getLatestNews = (n = HOME_NEWS_COUNT) => latest(content.news, n);
export const getCourses = () => content.courses;
export const getResearch = () => featured(content.projects);
export const getStudentsByRole = () => groupByRole(content.students);
export const getPublicationsByYear = () => groupByYear(content.publications);
export const getCv = () => content.cv;
export const getTalks = () => byYear(content.talks);
export const getHeroNet = () => hero;
