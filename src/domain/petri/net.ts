/**
 * Place/Transition net semantics: pure, no DOM.
 *
 * A transition t is enabled at marking M iff for every input place p:
 *   M(p) >= W(p, t)
 * Firing t yields M' where, for every place p:
 *   M'(p) = M(p) - W(p, t) + W(t, p)
 */

export type PlaceId = string;
export type TransitionId = string;
export type Marking = Readonly<Record<PlaceId, number>>;

export interface Place {
  id: PlaceId;
  /** Initial number of tokens (default 0). */
  initial?: number;
}

export interface Transition {
  id: TransitionId;
}

export interface Arc {
  from: string;
  to: string;
  /** Arc weight (default 1). */
  weight?: number;
}

export interface Net {
  places: readonly Place[];
  transitions: readonly Transition[];
  arcs: readonly Arc[];
}

export interface WeightedArc {
  place: PlaceId;
  weight: number;
}

const w = (a: Arc): number => a.weight ?? 1;

/** Input places of t with their arc weights (•t). */
export function preset(net: Net, t: TransitionId): WeightedArc[] {
  return net.arcs.filter((a) => a.to === t).map((a) => ({ place: a.from, weight: w(a) }));
}

/** Output places of t with their arc weights (t•). */
export function postset(net: Net, t: TransitionId): WeightedArc[] {
  return net.arcs.filter((a) => a.from === t).map((a) => ({ place: a.to, weight: w(a) }));
}

export function initialMarking(net: Net): Marking {
  return Object.fromEntries(net.places.map((p) => [p.id, p.initial ?? 0]));
}

export function isEnabled(net: Net, m: Marking, t: TransitionId): boolean {
  return preset(net, t).every(({ place, weight }) => (m[place] ?? 0) >= weight);
}

export function enabled(net: Net, m: Marking): TransitionId[] {
  return net.transitions.map((t) => t.id).filter((t) => isEnabled(net, m, t));
}

/** Fires t and returns a NEW marking. Throws if t is not enabled. */
export function fire(net: Net, m: Marking, t: TransitionId): Marking {
  if (!net.transitions.some((x) => x.id === t)) {
    throw new Error(`Unknown transition "${t}"`);
  }
  if (!isEnabled(net, m, t)) {
    throw new Error(`Transition "${t}" is not enabled`);
  }
  const next: Record<PlaceId, number> = { ...m };
  for (const { place, weight } of preset(net, t)) next[place] = (next[place] ?? 0) - weight;
  for (const { place, weight } of postset(net, t)) next[place] = (next[place] ?? 0) + weight;
  return next;
}

/** Structural checks. Returns a list of problems (empty means valid). */
export function validate(net: Net): string[] {
  const errors: string[] = [];
  const places = new Set(net.places.map((p) => p.id));
  const transitions = new Set(net.transitions.map((t) => t.id));
  const ids = [...net.places.map((p) => p.id), ...net.transitions.map((t) => t.id)];
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`Duplicate ids: ${[...new Set(dup)].join(', ')}`);

  for (const p of net.places) {
    const n = p.initial ?? 0;
    if (!Number.isInteger(n) || n < 0) errors.push(`Place "${p.id}" has invalid initial marking ${n}`);
  }
  for (const a of net.arcs) {
    const label = `${a.from}→${a.to}`;
    const pt = places.has(a.from) && transitions.has(a.to);
    const tp = transitions.has(a.from) && places.has(a.to);
    if (!pt && !tp) errors.push(`Arc ${label} must connect a place and a transition`);
    const weight = w(a);
    if (!Number.isInteger(weight) || weight < 1) errors.push(`Arc ${label} has invalid weight ${weight}`);
  }
  return errors;
}
