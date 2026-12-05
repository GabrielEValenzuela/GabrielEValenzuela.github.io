import { describe, expect, it } from 'vitest';
import { getHeroNet } from '../../composition/root';
import { LANGS } from '../../domain/shared/i18n';
import {
  attachPoint,
  BAR_LONG,
  barSize,
  labelBox,
  labelPlacement,
  PLACE_R,
  pointAlong,
  routeArcs,
  type Point,
} from './geometry';

const hero = getHeroNet();
const placeIds = new Set(hero.net.places.map((p) => p.id));
const isPlace = (id: string) => placeIds.has(id);
const ids = [...hero.net.places, ...hero.net.transitions].map((n) => n.id);
const labelled = ids.filter((id) => hero.labels[id]);

/** Axis-aligned segments of a polyline. */
const segments = (pts: Point[]) => pts.slice(1).map((b, i) => [pts[i]!, b] as const);
/** True when a horizontal and a vertical segment cross strictly inside both. */
const cross = ([a, b]: readonly [Point, Point], [c, d]: readonly [Point, Point]) => {
  const [h, v] =
    a.y === b.y
      ? [
          [a, b],
          [c, d],
        ]
      : [
          [c, d],
          [a, b],
        ];
  if (h[0]!.y !== h[1]!.y || v[0]!.x !== v[1]!.x) return false; // parallel: the overlap test covers it
  const within = (t: number, p: number, q: number) => t > Math.min(p, q) + 0.5 && t < Math.max(p, q) - 0.5;
  return within(v[0]!.x, h[0]!.x, h[1]!.x) && within(h[0]!.y, v[0]!.y, v[1]!.y);
};

/** Densely sample a polyline. */
const sample = (pts: Point[], step = 1): Point[] =>
  pts.slice(1).flatMap((b, i) => {
    const a = pts[i]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    return Array.from({ length: n + 1 }, (_, k) => ({
      x: a.x + ((b.x - a.x) * k) / n,
      y: a.y + ((b.y - a.y) * k) / n,
    }));
  });

for (const [name, layout] of Object.entries(hero.layouts)) {
  describe(`hero layout "${name}"`, () => {
    const arcs = routeArcs(hero.net.arcs, layout, isPlace);
    const bar = barSize(layout.bars);
    const inBar = (p: Point, id: string, pad = 0) => {
      const n = layout.nodes[id]!;
      return Math.abs(p.x - n.x) < bar.w / 2 + pad && Math.abs(p.y - n.y) < bar.h / 2 + pad;
    };
    const inPlace = (p: Point, id: string, pad = 0) => {
      const n = layout.nodes[id]!;
      return Math.hypot(p.x - n.x, p.y - n.y) < PLACE_R + pad;
    };
    const inNode = (p: Point, id: string, pad = 0) => (isPlace(id) ? inPlace(p, id, pad) : inBar(p, id, pad));

    it('routes every arc orthogonally (no diagonals)', () => {
      for (const a of arcs) {
        a.points.slice(1).forEach((b, i) => {
          const s = a.points[i]!;
          expect(Math.abs(s.x - b.x) < 0.01 || Math.abs(s.y - b.y) < 0.01, `${a.from}→${a.to}`).toBe(true);
        });
      }
    });

    it("starts and ends each arc on its nodes' boundaries", () => {
      for (const a of arcs) {
        const [s, e] = [a.points[0]!, a.points.at(-1)!];
        expect(inNode(s, a.from, 0.6) && !inNode(s, a.from, -0.6), `${a.from} start`).toBe(true);
        expect(inNode(e, a.to, 0.6) && !inNode(e, a.to, -0.6), `${a.to} end`).toBe(true);
      }
    });

    it('gives each arc its own attach point on a bar side, ≥ 12 apart', () => {
      for (const t of hero.net.transitions) {
        const attach = arcs.flatMap((a) =>
          a.to === t.id ? [a.points.at(-1)!] : a.from === t.id ? [a.points[0]!] : [],
        );
        const along = (p: Point) => (layout.bars === 'horizontal' ? p.x : p.y);
        const side = (p: Point) =>
          layout.bars === 'horizontal'
            ? Math.sign(p.y - layout.nodes[t.id]!.y)
            : Math.sign(p.x - layout.nodes[t.id]!.x);
        for (const s of [-1, 1]) {
          const xs = attach
            .filter((p) => side(p) === s)
            .map(along)
            .sort((a, b) => a - b);
          xs.slice(1).forEach((x, i) =>
            expect(x - xs[i]!, `${t.id}`).toBeGreaterThanOrEqual(Math.min(12, BAR_LONG / 3)),
          );
        }
      }
    });

    it('never routes an arc through a node it does not connect', () => {
      for (const a of arcs) {
        for (const id of ids.filter((i) => i !== a.from && i !== a.to)) {
          expect(
            sample(a.points).some((p) => inNode(p, id, 2)),
            `${a.from}→${a.to} crosses ${id}`,
          ).toBe(false);
        }
      }
    });

    it('never overlaps two arcs', () => {
      const pts = arcs.map((a) => sample(a.points, 2).slice(1, -1));
      pts.forEach((p, i) =>
        pts.slice(i + 1).forEach((q, j) => {
          const shared = p.filter((u) => q.some((v) => Math.hypot(u.x - v.x, u.y - v.y) < 1.5)).length;
          expect(
            shared,
            `${arcs[i]!.from}→${arcs[i]!.to} vs ${arcs[i + j + 1]!.from}→${arcs[i + j + 1]!.to}`,
          ).toBeLessThan(2);
        }),
      );
    });

    it('never crosses two arcs', () => {
      arcs.forEach((a, i) =>
        arcs.slice(i + 1).forEach((b) => {
          const hit = segments(a.points).some((s) => segments(b.points).some((t) => cross(s, t)));
          expect(hit, `${a.from}→${a.to} crosses ${b.from}→${b.to}`).toBe(false);
        }),
      );
    });

    for (const lang of LANGS) {
      it(`places ${lang} labels inside the frame, clear of nodes, arcs and each other`, () => {
        const [vx, vy, vw, vh] = layout.viewBox;
        const boxes = labelled.map((id) => {
          const extent = isPlace(id) ? { w: PLACE_R * 2, h: PLACE_R * 2 } : bar;
          const text = hero.labels[id]![lang];
          const node = layout.nodes[id]!;
          const at = labelPlacement(node, node.label!, extent, layout.fontSize);
          return { id, ...labelBox(at, text, layout.fontSize) };
        });
        const hit = (b: (typeof boxes)[number], p: Point) => p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1;
        for (const b of boxes) {
          expect(b.x0 >= vx && b.x1 <= vx + vw && b.y0 >= vy && b.y1 <= vy + vh, `${b.id} outside viewBox`).toBe(true);
          for (const a of arcs)
            expect(
              sample(a.points).some((p) => hit(b, p)),
              `${b.id} label on ${a.from}→${a.to}`,
            ).toBe(false);
          for (const id of ids) {
            const n = layout.nodes[id]!;
            expect(hit(b, n), `${b.id} label covers ${id}`).toBe(false);
          }
          for (const c of boxes) {
            if (c === b) continue;
            const overlap = b.x0 < c.x1 && c.x0 < b.x1 && b.y0 < c.y1 && c.y0 < b.y1;
            expect(overlap, `${b.id} label overlaps ${c.id}`).toBe(false);
          }
        }
      });
    }
  });
}

describe('pointAlong', () => {
  const path = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ];
  it('interpolates by arc length across segments', () => {
    expect(pointAlong(path, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAlong(path, 0.25)).toEqual({ x: 5, y: 0 });
    expect(pointAlong(path, 0.75)).toEqual({ x: 10, y: 5 });
    expect(pointAlong(path, 1)).toEqual({ x: 10, y: 10 });
    expect(pointAlong(path, 2)).toEqual({ x: 10, y: 10 });
  });
});

describe('routing', () => {
  const nodes = { p: { x: 0, y: 0 }, t: { x: 100, y: 60 } };
  const isPlace = (id: string) => id === 'p';

  it('meets places on the circle and bars on their sides, even off-centre', () => {
    expect(attachPoint({ x: 0, y: 0 }, { x: 0, y: 50 }, 'place')).toEqual({ x: 0, y: PLACE_R });
    const off = attachPoint({ x: 0, y: 0 }, { x: -50, y: 10 }, 'place');
    expect(off.y).toBe(10);
    expect(Math.hypot(off.x, off.y)).toBeCloseTo(PLACE_R);
    expect(attachPoint({ x: 0, y: 0 }, { x: 8, y: -40 }, { w: 48, h: 8 })).toEqual({ x: 8, y: -4 });
    expect(attachPoint({ x: 0, y: 0 }, { x: 40, y: 2 }, { w: 48, h: 8 })).toEqual({ x: 24, y: 2 });
  });

  it('refuses diagonal approaches and missing routes', () => {
    expect(() => attachPoint({ x: 0, y: 0 }, { x: 30, y: 30 }, 'place')).toThrow(/orthogonal/);
    const bad = { bars: 'horizontal' as const, nodes, routes: { 'p>t': [[50, 50]] as [number, number][] } };
    expect(() => routeArcs([{ from: 'p', to: 't' }], bad, isPlace)).toThrow(/p>t at p/);
    expect(() => routeArcs([{ from: 't', to: 'p' }], bad, isPlace)).toThrow(/no route for t>p/);
  });

  it('draws a straight arc when a route has no corners', () => {
    const aligned = {
      bars: 'horizontal' as const,
      nodes: { p: { x: 0, y: 0 }, t: { x: 0, y: 60 } },
      routes: { 'p>t': [] },
    };
    expect(routeArcs([{ from: 'p', to: 't' }], aligned, isPlace)[0]!.points).toEqual([
      { x: 0, y: PLACE_R },
      { x: 0, y: 56 },
    ]);
  });
});
