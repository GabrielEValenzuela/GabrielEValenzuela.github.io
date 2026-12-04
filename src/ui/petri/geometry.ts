/**
 * Drawing geometry for the hero net. Shared by the build-time SVG (PetriHero.astro)
 * and the client animation, so tokens are always drawn the same way.
 * No semantics here: those live in petri.ts.
 */

export const PLACE_R = 24;
export const TOKEN_R = 4.5;
export const BAR_W = 10;
export const BAR_H = 50;
/** Above this many tokens a place shows a numeral instead of dots. */
export const MAX_DOTS = 5;

export interface Point { x: number; y: number }
export interface NodeXY { id: string; x: number; y: number }

const D = 7.5;
const OFFSETS: Point[][] = [
  [],
  [{ x: 0, y: 0 }],
  [{ x: -D, y: 0 }, { x: D, y: 0 }],
  [{ x: 0, y: -D }, { x: -D, y: D * 0.75 }, { x: D, y: D * 0.75 }],
  [{ x: -D, y: -D }, { x: D, y: -D }, { x: -D, y: D }, { x: D, y: D }],
  [{ x: -D, y: -D }, { x: D, y: -D }, { x: 0, y: 0 }, { x: -D, y: D }, { x: D, y: D }],
];

/** Token dot positions relative to the place center, or null → draw a numeral. */
export function dotOffsets(n: number): Point[] | null {
  return n <= MAX_DOTS ? OFFSETS[n]! : null;
}

/** Where a segment from the bar center toward `toward` leaves the bar rectangle. */
function barExit(bar: Point, toward: Point): Point {
  const dx = toward.x - bar.x;
  const dy = toward.y - bar.y;
  const s = Math.min(
    dx === 0 ? Infinity : BAR_W / 2 / Math.abs(dx),
    dy === 0 ? Infinity : BAR_H / 2 / Math.abs(dy),
  );
  return { x: bar.x + dx * s, y: bar.y + dy * s };
}

function circleExit(c: Point, toward: Point, r = PLACE_R): Point {
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: c.x + (dx / len) * r, y: c.y + (dy / len) * r };
}

/** Straight arc from the boundary of `from` to the boundary of `to`. */
export function arcEndpoints(from: NodeXY, to: NodeXY, fromIsPlace: boolean): { a: Point; b: Point } {
  const a = fromIsPlace ? circleExit(from, to) : barExit(from, to);
  const b = fromIsPlace ? barExit(to, from) : circleExit(to, from);
  return { a, b };
}

export const r1 = (n: number) => Math.round(n * 10) / 10;
