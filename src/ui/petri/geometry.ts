/**
 * Drawing geometry for Petri net figures (presentation only; semantics live in
 * domain/petri). Arcs follow diagram-design's connector rules: orthogonal
 * routing with rounded elbows, and one attach point per arc on each bar side,
 * fanned at L·k/(N+1).
 */

export const PLACE_R = 24;
export const TOKEN_R = 4.5;
export const BAR_LONG = 48;
export const BAR_SHORT = 8;
export const CORNER_R = 8;
/** Above this many tokens a place shows a numeral instead of dots. */
export const MAX_DOTS = 5;

export interface Point {
  x: number;
  y: number;
}
export type Side = 'above' | 'below' | 'left' | 'right';
export type BarOrientation = 'horizontal' | 'vertical';
export interface NodeLayout {
  x: number;
  y: number;
  label: Side;
}
export interface ArcSpec {
  from: string;
  to: string;
}

export interface RoutedArc {
  from: string;
  to: string;
  /** Polyline vertices, start → end (end touches the target's boundary). */
  points: Point[];
  /** SVG path with rounded elbows. */
  d: string;
}

// ---------------------------------------------------------------- tokens

const D = 7.5;
const OFFSETS: Point[][] = [
  [],
  [{ x: 0, y: 0 }],
  [
    { x: -D, y: 0 },
    { x: D, y: 0 },
  ],
  [
    { x: 0, y: -D },
    { x: -D, y: D * 0.75 },
    { x: D, y: D * 0.75 },
  ],
  [
    { x: -D, y: -D },
    { x: D, y: -D },
    { x: -D, y: D },
    { x: D, y: D },
  ],
  [
    { x: -D, y: -D },
    { x: D, y: -D },
    { x: 0, y: 0 },
    { x: -D, y: D },
    { x: D, y: D },
  ],
];

/** Token dot positions relative to the place center, or null → draw a numeral. */
export function dotOffsets(n: number): Point[] | null {
  return n <= MAX_DOTS ? OFFSETS[n]! : null;
}

// ---------------------------------------------------------------- bars

export function barSize(o: BarOrientation): { w: number; h: number } {
  return o === 'horizontal' ? { w: BAR_LONG, h: BAR_SHORT } : { w: BAR_SHORT, h: BAR_LONG };
}

// ---------------------------------------------------------------- routing

/** Swap axes so one routine routes both orientations. */
const flip = (p: Point): Point => ({ x: p.y, y: p.x });

/**
 * Routes every arc of a P/T net. Each arc leaves its place horizontally (for
 * horizontal bars), turns once, and enters the bar vertically at its own
 * attach point; vertical bars are the same with the axes swapped.
 */
export function routeArcs(
  arcs: readonly ArcSpec[],
  nodes: Readonly<Record<string, NodeLayout>>,
  isPlace: (id: string) => boolean,
  bars: BarOrientation,
): RoutedArc[] {
  const f = bars === 'vertical' ? flip : (p: Point) => p;
  const pos = (id: string): Point => f(nodes[id]!);

  // Group arcs by (transition, side) to fan their attach points.
  const groups = new Map<string, { arc: ArcSpec; place: Point; bar: Point }[]>();
  for (const arc of arcs) {
    const t = isPlace(arc.from) ? arc.to : arc.from;
    const p = isPlace(arc.from) ? arc.from : arc.to;
    const bar = pos(t);
    const place = pos(p);
    const side = place.y < bar.y ? 'top' : 'bottom';
    const key = `${t}|${side}`;
    groups.set(key, [...(groups.get(key) ?? []), { arc, place, bar }]);
  }

  const routed = new Map<ArcSpec, Point[]>();
  for (const [key, list] of groups) {
    const top = key.endsWith('|top');
    list.sort((a, b) => a.place.x - b.place.x);
    list.forEach(({ arc, place, bar }, k) => {
      const ax = bar.x - BAR_LONG / 2 + (BAR_LONG * (k + 1)) / (list.length + 1);
      const barEdge = { x: ax, y: bar.y + (top ? -BAR_SHORT / 2 : BAR_SHORT / 2) };
      let placeEdge: Point;
      let pts: Point[];
      if (Math.abs(ax - place.x) < 0.5) {
        // aligned: straight vertical segment
        placeEdge = { x: place.x, y: place.y + (top ? PLACE_R : -PLACE_R) };
        pts = [placeEdge, barEdge];
      } else {
        placeEdge = { x: place.x + Math.sign(ax - place.x) * PLACE_R, y: place.y };
        pts = [placeEdge, { x: ax, y: place.y }, barEdge];
      }
      // stored place → bar; reversed below for transition → place arcs
      routed.set(arc, isPlace(arc.from) ? pts : [...pts].reverse());
    });
  }

  return arcs.map((arc) => {
    const points = routed.get(arc)!.map(f);
    return { from: arc.from, to: arc.to, points, d: roundedPath(points, CORNER_R) };
  });
}

/** Polyline → SVG path with circular-ish (quadratic) rounded elbows of radius r. */
export function roundedPath(pts: readonly Point[], r: number): string {
  const n = (v: number) => Math.round(v * 10) / 10;
  if (pts.length < 2) return '';
  let d = `M${n(pts[0]!.x)} ${n(pts[0]!.y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1]!, pts[i]!, pts[i + 1]!];
    const r1 = Math.min(r, dist(a, b) / 2, dist(b, c) / 2);
    const p1 = toward(b, a, r1);
    const p2 = toward(b, c, r1);
    d += ` L${n(p1.x)} ${n(p1.y)} Q${n(b.x)} ${n(b.y)} ${n(p2.x)} ${n(p2.y)}`;
  }
  const last = pts[pts.length - 1]!;
  return `${d} L${n(last.x)} ${n(last.y)}`;
}

const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const toward = (from: Point, to: Point, len: number): Point => {
  const d = dist(from, to) || 1;
  return { x: from.x + ((to.x - from.x) / d) * len, y: from.y + ((to.y - from.y) / d) * len };
};

/** Point at fraction t ∈ [0,1] of a polyline's length (used to move tokens). */
export function pointAlong(pts: readonly Point[], t: number): Point {
  const lens = pts.slice(1).map((p, i) => dist(pts[i]!, p));
  let rest = Math.min(Math.max(t, 0), 1) * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (rest <= lens[i]! || i === lens.length - 1) return toward(pts[i]!, pts[i + 1]!, Math.min(rest, lens[i]!));
    rest -= lens[i]!;
  }
  return pts[0]!;
}

// ---------------------------------------------------------------- labels

export interface LabelPlacement {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

/** Where a node's label goes, given how far its shape extends on that side. */
export function labelPlacement(node: NodeLayout, extent: { w: number; h: number }, fontSize: number): LabelPlacement {
  const gap = 10;
  const mid = fontSize * 0.35; // optical vertical centering of a text line
  switch (node.label) {
    case 'above':
      return { x: node.x, y: node.y - extent.h / 2 - gap, anchor: 'middle' };
    case 'below':
      return { x: node.x, y: node.y + extent.h / 2 + gap + fontSize * 0.75, anchor: 'middle' };
    case 'left':
      return { x: node.x - extent.w / 2 - gap, y: node.y + mid, anchor: 'end' };
    case 'right':
      return { x: node.x + extent.w / 2 + gap, y: node.y + mid, anchor: 'start' };
  }
}

/** Approximate rendered box of a label (for overlap and bounds checks). */
export function labelBox(l: LabelPlacement, text: string, fontSize: number) {
  const w = text.length * fontSize * 0.56;
  const x0 = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - w : l.x - w / 2;
  return { x0, x1: x0 + w, y0: l.y - fontSize * 0.75, y1: l.y + fontSize * 0.25 };
}
