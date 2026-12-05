import { describe, expect, it } from 'vitest';
import raw from '../../data/petri-hero.json';
import { createJsonHeroSource, loadHero } from './json-hero-source';

describe('hero net data', () => {
  const hero = createJsonHeroSource().heroNet();

  it('loads five philosophers: think, eat and a fork each; take and release each', () => {
    expect(hero.philosophers).toBe(5);
    expect(hero.net.places).toHaveLength(15);
    expect(hero.net.transitions).toHaveLength(10);
    expect(hero.net.arcs).toHaveLength(40);
  });

  it('rejects a layout missing a node, a route or a label side, and labels for unknown nodes', () => {
    const broken = structuredClone(raw) as typeof raw;
    const tall = broken.layouts.tall as { nodes: Record<string, unknown>; routes: Record<string, unknown> };
    delete tall.nodes.take_2;
    delete tall.routes['fork_3>take_3'];
    delete (broken.layouts.wide.nodes.think_1 as { label?: string }).label;
    (broken.labels as Record<string, unknown>).ghost = { es: 'x', en: 'x' };
    expect(() => loadHero(broken)).toThrow(/wide.*think_1[\s\S]*tall.*take_2[\s\S]*fork_3>take_3[\s\S]*ghost/);
  });
});
