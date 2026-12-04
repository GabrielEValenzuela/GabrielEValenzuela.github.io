/**
 * Adapter: implements the HeroNetSource port over src/data/petri-hero.json.
 * Validates the model (domain rules) and that every layout and label covers
 * every node.
 */
import { z } from 'astro/zod';
import raw from '../../data/petri-hero.json';
import { validate } from '../../domain/petri/net';
import type { HeroFigure, HeroNetSource } from '../../application/ports';

const layout = z.object({
  viewBox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  bars: z.enum(['horizontal', 'vertical']),
  fontSize: z.number().positive(),
  nodes: z.record(
    z.string(),
    z.object({ x: z.number(), y: z.number(), label: z.enum(['above', 'below', 'left', 'right']) }),
  ),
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

export function loadHero(data: unknown): HeroFigure {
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

export function createJsonHeroSource(data: unknown = raw): HeroNetSource {
  const hero = loadHero(data);
  return { heroNet: () => hero };
}
