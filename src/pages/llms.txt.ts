import type { APIRoute } from 'astro';
import { isLink, isTodo, profile, projects, teaching } from '../lib/data';
import { navOrder, routes } from '../i18n/routes';
import { ui } from '../i18n/ui';

/** /llms.txt: a plain-text summary of the site for language models (llmstxt.org). */
export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const clean = (v: string) => (isTodo(v) ? '(pending)' : v);
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.bio.en}`,
    '',
    'Roles:',
    ...profile.roles.map((r) => `- ${clean(r.en)}`),
    '',
    '## Pages (English)',
    ...navOrder.map((k) => `- [${ui.en.nav[k]}](${abs(routes[k].en)}): ${ui.en.description[k]}`),
    '',
    '## Páginas (español)',
    ...navOrder.map((k) => `- [${ui.es.nav[k]}](${abs(routes[k].es)}): ${ui.es.description[k]}`),
    '',
    '## Projects',
    ...projects.map((p) => `- ${p.title} (${p.status}): ${p.summary.en.replace(/\s+/g, ' ')}`),
    '',
    '## Teaching',
    ...teaching.map((c) => `- ${c.name.en} (${c.name.es}), ${c.institution}: ${c.role.en}`),
    '',
    '## Links',
    ...profile.affiliations.filter((a) => isLink(a.url)).map((a) => `- [${a.name}](${a.url})`),
    ...Object.entries(profile.links).filter(([, u]) => isLink(u)).map(([k, u]) => `- [${k}](${u})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
