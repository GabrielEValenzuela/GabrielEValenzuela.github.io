/**
 * Boundary validation: raw YAML → domain objects.
 * Placeholder links ("TODO:") become null here, so the domain never sees them;
 * placeholder *text* is kept so the site can show it as a visible gap.
 */
import { z } from 'astro/zod';
import { isoDate, isPlaceholder, SECTIONS, type Reference, type Section } from '../../domain/shared/content';
import { PROFILE_LINKS } from '../../domain/academic/profile';
import { STUDENT_ROLES } from '../../domain/academic/mentoring';

const text = z.string().trim().min(1);
/** Free text that may be empty; bare YAML numbers (e.g. a year) are accepted as text. */
const anyText = z.union([z.string(), z.number()]).transform(String).default('');
const localized = z.object({ es: text, en: text });

const LINKABLE = /^(https?:\/\/|mailto:|\/)/;
const optionalUrl = z
  .string()
  .nullish()
  .transform((v) => (v == null || v.trim() === '' || isPlaceholder(v) ? null : v.trim()))
  .refine((v) => v === null || LINKABLE.test(v), 'must be an absolute URL, a mailto: or a site path');

const optionalEmail = z
  .string()
  .nullish()
  .transform((v) => (v == null || isPlaceholder(v) ? null : v.trim()))
  .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'must be an e-mail address');

const reference = z
  .string()
  .nullish()
  .transform((v, ctx): Reference | null => {
    if (v == null || v.trim() === '' || isPlaceholder(v)) return null;
    if ((SECTIONS as readonly string[]).includes(v)) return { section: v as Section };
    if (LINKABLE.test(v)) return { url: v };
    ctx.addIssue({ code: 'custom', message: `"${v}" is neither a section (${SECTIONS.join(' | ')}) nor a URL` });
    return z.NEVER;
  });

export const profileSchema = z.object({
  name: text,
  short: text,
  headline: localized,
  roles: z.array(localized).min(1),
  affiliations: z.array(z.object({ name: text, short: text, url: optionalUrl })),
  email: optionalEmail,
  photo: optionalUrl,
  links: z.partialRecord(z.enum(PROFILE_LINKS), z.string().nullish()).optional()
    .transform((links) => Object.fromEntries(
      Object.entries(links ?? {}).flatMap(([k, v]) => (v && !isPlaceholder(v) && LINKABLE.test(v) ? [[k, v]] : [])),
    )),
  bio: localized,
  interests: z.array(localized).default([]),
});

export const newsSchema = z.array(z.object({
  date: z.string().transform((d, ctx) => {
    try { return isoDate(d); } catch (e) { ctx.addIssue({ code: 'custom', message: (e as Error).message }); return z.NEVER; }
  }),
  es: text,
  en: text,
  link: reference,
}).transform(({ date, es, en, link }) => ({ date, text: { es, en }, ref: link })));

export const coursesSchema = z.array(z.object({
  name: localized,
  institution: text,
  role: localized,
  program: optionalUrl,
  materials: optionalUrl,
}));

export const studentsSchema = z.array(z.object({
  name: text,
  role: z.enum(STUDENT_ROLES),
  period: text,
  topic: localized,
  repo: optionalUrl,
  photo: optionalUrl,
}));

/** Proper names (e.g. "PetriNet Studio") may be one string; anything else is {es, en}. */
const name = z.union([text.transform((s) => ({ es: s, en: s })), localized]);

export const projectsSchema = z.array(z.object({
  id: text,
  title: name,
  status: z.enum(['active', 'finished']),
  summary: localized,
  links: z.array(z.object({ label: localized, url: optionalUrl })).default([]),
}));

export const talksSchema = z.array(z.object({
  year: z.union([z.number().int().min(1900), text]),
  title: text,
  event: text,
  url: optionalUrl,
}));

export const cvSchema = z.object({
  sections: z.array(z.object({
    id: text,
    title: localized,
    entries: z.array(z.object({
      when: anyText,
      title: localized,
      where: anyText,
      detail: localized.nullish().transform((d) => d ?? null),
    })),
  })),
});
