import { describe, expect, it } from 'vitest';
import { createJsonHeroSource } from '../../infrastructure/petri/json-hero-source';

const hero = createJsonHeroSource().heroNet();
import { enabled, fire, initialMarking, isEnabled, postset, preset, validate, type Marking, type Net } from './net';

/** Deterministic PRNG so the random-walk test is reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// p1 --2--> t1 --1--> p2 ; p3 --1--> t1 ; t1 --3--> p3 (self-loop with different weights)
const weighted: Net = {
  places: [{ id: 'p1', initial: 2 }, { id: 'p2' }, { id: 'p3', initial: 1 }],
  transitions: [{ id: 't1' }],
  arcs: [
    { from: 'p1', to: 't1', weight: 2 },
    { from: 'p3', to: 't1' },
    { from: 't1', to: 'p2' },
    { from: 't1', to: 'p3', weight: 3 },
  ],
};

describe('pre/postsets', () => {
  it('lists input and output places with weights', () => {
    expect(preset(weighted, 't1')).toEqual([
      { place: 'p1', weight: 2 },
      { place: 'p3', weight: 1 },
    ]);
    expect(postset(weighted, 't1')).toEqual([
      { place: 'p2', weight: 1 },
      { place: 'p3', weight: 3 },
    ]);
  });
});

describe('enabling', () => {
  it('requires every input place to hold at least the arc weight', () => {
    expect(isEnabled(weighted, { p1: 2, p2: 0, p3: 1 }, 't1')).toBe(true);
    expect(isEnabled(weighted, { p1: 1, p2: 0, p3: 1 }, 't1')).toBe(false); // weight 2 not met
    expect(isEnabled(weighted, { p1: 5, p2: 0, p3: 0 }, 't1')).toBe(false); // p3 empty
  });

  it('a transition without inputs is always enabled', () => {
    const source: Net = { places: [{ id: 'p' }], transitions: [{ id: 't' }], arcs: [{ from: 't', to: 'p' }] };
    expect(enabled(source, { p: 0 })).toEqual(['t']);
  });
});

describe('firing', () => {
  it('consumes W(p,t) and produces W(t,p)', () => {
    const m0 = initialMarking(weighted);
    expect(m0).toEqual({ p1: 2, p2: 0, p3: 1 });
    expect(fire(weighted, m0, 't1')).toEqual({ p1: 0, p2: 1, p3: 3 });
  });

  it('does not mutate the input marking', () => {
    const m0 = Object.freeze({ p1: 2, p2: 0, p3: 1 });
    fire(weighted, m0, 't1');
    expect(m0).toEqual({ p1: 2, p2: 0, p3: 1 });
  });

  it('throws when the transition is not enabled or unknown', () => {
    expect(() => fire(weighted, { p1: 1, p2: 0, p3: 1 }, 't1')).toThrow(/not enabled/);
    expect(() => fire(weighted, { p1: 2, p2: 0, p3: 1 }, 'nope')).toThrow(/Unknown/);
  });
});

describe('validate', () => {
  it('accepts a well-formed net', () => {
    expect(validate(weighted)).toEqual([]);
  });

  it('rejects place→place arcs, bad weights, bad markings and duplicate ids', () => {
    const bad: Net = {
      places: [{ id: 'a', initial: -1 }, { id: 'b' }, { id: 'x' }],
      transitions: [{ id: 't' }, { id: 'x' }],
      arcs: [
        { from: 'a', to: 'b' },
        { from: 'a', to: 't', weight: 0 },
        { from: 't', to: 'b', weight: 1.5 },
      ],
    };
    const errors = validate(bad);
    expect(errors.some((e) => /Duplicate ids: x/.test(e))).toBe(true);
    expect(errors.some((e) => /"a" has invalid initial/.test(e))).toBe(true);
    expect(errors.some((e) => /a→b must connect/.test(e))).toBe(true);
    expect(errors.some((e) => /a→t has invalid weight 0/.test(e))).toBe(true);
    expect(errors.some((e) => /t→b has invalid weight 1.5/.test(e))).toBe(true);
  });
});

describe('hero net: producer/consumer with bounded buffer', () => {
  const net = hero.net;
  const N = hero.bound;

  it('is structurally valid', () => {
    expect(validate(net)).toEqual([]);
  });

  it('starts with only "produce" enabled', () => {
    expect(enabled(net, initialMarking(net))).toEqual(['t_produce']);
  });

  it('cannot put into a full buffer', () => {
    const fullBuffer: Marking = {
      p_prod_idle: 0,
      p_prod_ready: 1,
      p_empty: 0,
      p_full: N,
      p_cons_idle: 0,
      p_cons_ready: 1,
    };
    expect(isEnabled(net, fullBuffer, 't_put')).toBe(false);
  });

  it('keeps its invariants and never deadlocks over a long random run', () => {
    const rand = mulberry32(42);
    let m = initialMarking(net);
    const seen = new Set<string>();
    for (let i = 0; i < 10_000; i++) {
      const choices = enabled(net, m);
      expect(choices.length).toBeGreaterThan(0);
      m = fire(net, m, choices[Math.floor(rand() * choices.length)]!);
      expect(m.p_empty! + m.p_full!).toBe(N);
      expect(m.p_prod_idle! + m.p_prod_ready!).toBe(1);
      expect(m.p_cons_idle! + m.p_cons_ready!).toBe(1);
      expect(Object.values(m).every((n) => n >= 0)).toBe(true);
      seen.add(JSON.stringify(m));
    }
    // 2 (producer) × (N+1) (buffer) × 2 (consumer) reachable markings
    expect(seen.size).toBe(2 * (N + 1) * 2);
  });
});
