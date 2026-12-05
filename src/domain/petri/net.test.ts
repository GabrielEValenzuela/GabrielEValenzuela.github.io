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

describe('hero net: dining philosophers', () => {
  const net = hero.net;
  const N = hero.philosophers;
  const seats = Array.from({ length: N }, (_, k) => k + 1);
  const next = (i: number) => (i % N) + 1;

  it('is structurally valid', () => {
    expect(validate(net)).toEqual([]);
  });

  it('starts with everyone thinking, so anyone may take their forks', () => {
    expect(enabled(net, initialMarking(net))).toEqual(seats.map((i) => `take_${i}`));
  });

  it('needs both forks at once to eat', () => {
    const m: Marking = { ...initialMarking(net), fork_2: 0 };
    expect(isEnabled(net, m, 'take_1')).toBe(false); // right fork taken
    expect(isEnabled(net, m, 'take_2')).toBe(false); // left fork taken
    expect(isEnabled(net, m, 'take_3')).toBe(true);
  });

  it('never lets neighbours eat together and never deadlocks over a long random run', () => {
    const rand = mulberry32(42);
    let m = initialMarking(net);
    const seen = new Set<string>();
    for (let k = 0; k < 10_000; k++) {
      const choices = enabled(net, m);
      expect(choices.length).toBeGreaterThan(0);
      m = fire(net, m, choices[Math.floor(rand() * choices.length)]!);
      for (const i of seats) {
        expect(m[`think_${i}`]! + m[`eat_${i}`]!).toBe(1);
        // fork i lies between philosopher i − 1 and philosopher i
        expect(m[`fork_${next(i)}`]! + m[`eat_${i}`]! + m[`eat_${next(i)}`]!).toBe(1);
      }
      seen.add(seats.map((i) => m[`eat_${i}`]).join(''));
    }
    // who is eating: no one, any one of N, or any of the N non-adjacent pairs (N = 5)
    expect(seen.size).toBe(1 + N + (N * (N - 3)) / 2);
  });
});
