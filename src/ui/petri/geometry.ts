/**
 * Drawing geometry for Petri net figures (presentation only; semantics live in
 * domain/petri). Arcs follow diagram-design's connector rules: orthogonal
 * routes with rounded elbows. Layouts give each arc's corners; this module
 * adds the end points where the arc meets its place (circle) and bar.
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
  label?: Side;
}
export interface ArcSpec {
  from: string;
  to: string;
}
export interface FigureLayout {
  bars: BarOrientation;
  nodes: Readonly<Record<string, NodeLayout>>;
  /** Corners of each arc, keyed "from>to"; empty for a straight arc. */
  routes: Readonly<Record<string, readonly (readonly [number, number])[]>>;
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

/**
 * Where an arc leaves or enters a node, heading straight to the next corner
 * `toward`: on the circle for places, on a side of the bar for transitions.
 * Throws when that segment could not be horizontal or vertical.
 */
export function attachPoint(node: Point, toward: Point, shape: 'place' | { w: number; h: number }): Point {
  const dx = toward.x - node.x;
  const dy = toward.y - node.y;
  const [hw, hh] = shape === 'place' ? [PLACE_R, PLACE_R] : [shape.w / 2, shape.h / 2];
  const edge = (offset: number, half: number) => (shape === 'place' ? Math.sqrt(PLACE_R ** 2 - offset ** 2) : half);
  if (Math.abs(dx) < hw && Math.abs(dy) > hh) return { x: toward.x, y: node.y + Math.sign(dy) * edge(dx, hh) };
  if (Math.abs(dy) < hh && Math.abs(dx) > hw) return { x: node.x + Math.sign(dx) * edge(dy, hw), y: toward.y };
  throw new Error(`no orthogonal attach from (${node.x}, ${node.y}) toward (${toward.x}, ${toward.y})`);
}

/** Routes every arc of a P/T net along its layout's corners. */
export function routeArcs(
  arcs: readonly ArcSpec[],
  layout: FigureLayout,
  isPlace: (id: string) => boolean,
): RoutedArc[] {
  const bar = barSize(layout.bars);
  return arcs.map(({ from, to }) => {
    const key = `${from}>${to}`;
    const route = layout.routes[key];
    if (!route) throw new Error(`no route for ${key}`);
    const corners = route.map(([x, y]) => ({ x, y }));
    const [a, b] = [layout.nodes[from]!, layout.nodes[to]!];
    const end = (id: string, n: Point, toward: Point) => {
      try {
        return attachPoint(n, toward, isPlace(id) ? 'place' : bar);
      } catch (e) {
        throw new Error(`${key} at ${id}: ${(e as Error).message}`, { cause: e });
      }
    };
    const points = [end(from, a, corners[0] ?? b), ...corners, end(to, b, corners.at(-1) ?? a)];
    return { from, to, points, d: roundedPath(points, CORNER_R) };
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

/** Where a label goes on `side` of a node, given how far the node's shape extends. */
export function labelPlacement(
  node: Point,
  side: Side,
  extent: { w: number; h: number },
  fontSize: number,
): LabelPlacement {
  const gap = 10;
  const mid = fontSize * 0.35; // optical vertical centering of a text line
  switch (side) {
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
