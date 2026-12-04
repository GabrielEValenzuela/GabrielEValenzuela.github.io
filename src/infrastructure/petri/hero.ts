/**
 * Loads the hero net: the model (domain Net + initial marking) plus the data
 * the UI needs to draw it (labels, layouts). Validated at the boundary.
 */
import { z } from 'astro/zod';
import raw from '../../data/petri-hero.json';
import { validate, type Net } from '../../domain/petri/net';

const side = z.enum(['above', 'below', 'left', 'right']);
const layout = z.object({
  viewBox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  bars: z.enum(['horizontal', 'vertical']),
  fontSize: z.number().positive(),
  nodes: z.record(z.string(), z.object({ x: z.number(), y: z.number(), label: side })),
});

const schema = z.object({
  bound: z.number().int().positive(),
  net: z.object({
    places: z.array(z.object({ id: z.string(), initial: z.number().int().min(0).default(0) })),
    transitions: z.array(z.object({ id: z.string() })),
    arcs: z.array(z.object({ from: z.string(), to: z.string(), weight: z.number().int().min(1).default(1) })),
  }),
  labels: z.record(z.string(), z.object({ es: z.string(), en: z.string() })),
  layouts: z.object({ wide: layout, tall: layout }),
});

export type LabelSide = z.infer<typeof side>;
export type HeroLayout = z.infer<typeof layout>;
export type HeroNet = z.infer<typeof schema> & { net: Net };

export function loadHero(data: unknown): HeroNet {
  const hero = schema.parse(data);
  const problems = validate(hero.net);
  const ids = [...hero.net.places, ...hero.net.transitions].map((n) => n.id);
  for (const [name, l] of Object.entries(hero.layouts)) {
    for (const id of ids) if (!l.nodes[id]) problems.push(`layout "${name}" has no position for "${id}"`);
  }
  for (const id of ids) if (!hero.labels[id]) problems.push(`no label for "${id}"`);
  if (problems.length) throw new Error(`[petri] src/data/petri-hero.json:\n  - ${problems.join('\n  - ')}`);
  return hero;
}

export const hero: HeroNet = loadHero(raw);
