import type { APIRoute } from 'astro';
import {
  getMentorshipsByKind,
  getTeaching,
  getProfile,
  getProfileLinks,
  getResearch,
  getTalks,
} from '../composition/root';
import { isPlaceholder } from '../domain/shared/content';
import { NAV, routes } from '../ui/i18n/routes';
import { strings } from '../ui/i18n/strings';
import { formatTenure } from '../ui/format';

/** /llms.txt: a plain-text summary of the site for language models (llmstxt.org). */
export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const clean = (v: string) => (isPlaceholder(v) ? '(pending)' : v.replace(/\s+/g, ' '));
  const profile = getProfile();
  const { main, others } = getResearch();
  const pages = ['home', ...NAV] as const;
  const teaching = getTeaching();
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.headline.en}`,
    '',
    profile.bio.en.replace(/\s+/g, ' '),
    '',
    '## Pages (English)',
    ...pages.map((k) => `- [${strings.en.nav[k]}](${abs(routes[k].en)}): ${strings.en.description[k]}`),
    '',
    '## Páginas (español)',
    ...pages.map((k) => `- [${strings.es.nav[k]}](${abs(routes[k].es)}): ${strings.es.description[k]}`),
    '',
    '## Research',
    ...[main, ...others].flatMap((p) => (p ? [`- ${p.title.en} (${p.status}): ${clean(p.summary.en)}`] : [])),
    '',
    '## Teaching',
    ...[...teaching.current, ...teaching.past].map(
      (c) =>
        `- ${c.name.en} (${c.name.es}), ${c.institution}: ${c.role.en}, ${formatTenure(c.since, c.until, 'en') ?? 'current'}` +
        `${c.program ? ` — syllabus: ${c.program}` : ''}${c.materials ? ` — materials: ${c.materials}` : ''}`,
    ),
    '',
    '## Talks',
    ...getTalks().map((k) => `- ${k.title} (${k.event}, ${k.year})${k.url ? ` — ${k.url}` : ''}`),
    '',
    '## Student supervision',
    ...getMentorshipsByKind()
      .flatMap((g) => g.items)
      .map(
        (m) =>
          `- ${m.topic ? m.topic.en + ': ' : ''}${m.students.map((x) => x.name).join(', ')} (${m.role.en}, ${m.status})`,
      ),
    '',
    '## Contact and profiles',
    ...(profile.email ? [`- Email: ${profile.email}`] : []),
    ...getProfileLinks().map((l) => `- ${strings.en.links[l.kind]}: ${l.url}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
