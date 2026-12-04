import { describe, expect, it } from 'vitest';
import raw from '../../data/petri-hero.json';
import { createJsonHeroSource, loadHero } from './json-hero-source';

describe('hero net data', () => {
  const hero = createJsonHeroSource().heroNet();

  it('loads a valid net with a position and label for every node', () => {
    expect(hero.net.places).toHaveLength(6);
    expect(hero.net.transitions).toHaveLength(4);
  });

  it('rejects a layout missing a node', () => {
    const broken = structuredClone(raw) as typeof raw;
    delete (broken.layouts.tall.nodes as Record<string, unknown>).t_put;
    expect(() => loadHero(broken)).toThrow(/tall.*t_put/);
  });
});
