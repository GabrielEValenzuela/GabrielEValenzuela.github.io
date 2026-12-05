/**
 * Boundary validation: raw YAML → domain objects.
 * Placeholder links ("TODO:") become null here, so the domain never sees them;
 * placeholder *text* is kept so the site can show it as a visible gap.
 */
import { z } from 'astro/zod';
import { isPlaceholder } from '../../domain/shared/content';
import { PROFILE_LINKS } from '../../domain/academic/profile';
import { MENTORING_KINDS } from '../../domain/academic/mentoring';
import { notAfter, type YearMonth } from '../../domain/academic/cv';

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

export const profileSchema = z.object({
  name: text,
  short: text,
  headline: localized,
  roles: z.array(localized).min(1),
  affiliations: z.array(z.object({ name: text, short: text, url: optionalUrl })),
  email: optionalEmail,
  links: z
    .partialRecord(z.enum(PROFILE_LINKS), z.string().nullish())
    .optional()
    .transform((links) =>
      Object.fromEntries(
        Object.entries(links ?? {}).flatMap(([k, v]) => (v && !isPlaceholder(v) && LINKABLE.test(v) ? [[k, v]] : [])),
      ),
    ),
  bio: localized,
  interests: z.array(localized).default([]),
});

const year = z.number().int().min(1900);

export const coursesSchema = z.array(
  z
    .object({
      name: localized,
      institution: text,
      role: localized,
      since: year.nullish().transform((y) => y ?? null),
      until: year.nullish().transform((y) => y ?? null),
      program: optionalUrl,
      materials: optionalUrl,
    })
    .refine((c) => c.since === null || c.until === null || c.until >= c.since, {
      message: '`until` must not be earlier than `since`',
      path: ['until'],
    }),
);

export const mentorshipsSchema = z.array(
  z.object({
    kind: z.enum(MENTORING_KINDS),
    status: z.enum(['active', 'finished']),
    period: z.union([z.string(), z.number()]).transform(String).pipe(text),
    role: localized,
    degree: localized.nullish().transform((d) => d ?? null),
    topic: localized.nullish().transform((d) => d ?? null),
    students: z
      .array(
        z.object({
          name: text,
          github: optionalUrl,
          linkedin: optionalUrl,
        }),
      )
      .min(1),
  }),
);

/** Proper names (e.g. "PetriNet Studio") may be one string; anything else is {es, en}. */
const name = z.union([text.transform((s) => ({ es: s, en: s })), localized]);

export const projectsSchema = z.array(
  z.object({
    id: text,
    title: name,
    status: z.enum(['active', 'finished']),
    summary: localized,
    links: z.array(z.object({ label: localized, url: optionalUrl })).default([]),
  }),
);

export const resourcesSchema = z.array(
  z.object({
    year: z.number().int().min(1900),
    title: localized,
    url: z.url(),
  }),
);

export const talksSchema = z.array(
  z.object({
    year: z.union([z.number().int().min(1900), text]),
    title: text,
    language: z.enum(['es', 'en']).default('en'),
    event: text,
    url: optionalUrl,
  }),
);

/** "2025" or "2025-12" in the data; a year/month pair in the domain. */
const yearMonth = z
  .union([z.number().int().min(1900), z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'must be YYYY or YYYY-MM')])
  .transform((v): YearMonth => {
    const [year, month] = String(v).split('-');
    return { year: Number(year), month: month ? Number(month) : null };
  });

export const cvSchema = z.object({
  summary: localized,
  sections: z.array(
    z.object({
      id: text,
      title: localized,
      entries: z.array(
        z
          .object({
            from: yearMonth.optional(),
            to: z.union([z.literal('present'), yearMonth]).optional(),
            title: localized,
            where: anyText,
            detail: localized.nullish().transform((d) => d ?? null),
          })
          .refine((e) => e.to === undefined || e.from !== undefined, { message: 'needs from', path: ['from'] })
          .refine((e) => !e.from || !e.to || e.to === 'present' || notAfter(e.from, e.to), {
            message: 'must not come before from',
            path: ['to'],
          })
          .transform(({ from, to, ...rest }) => ({ ...rest, period: from ? { from, to: to ?? null } : null })),
      ),
    }),
  ),
});
