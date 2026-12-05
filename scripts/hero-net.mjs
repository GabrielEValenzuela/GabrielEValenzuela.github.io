#!/usr/bin/env node
/**
 * Generates src/data/petri-hero.json: the dining philosophers around a table
 * (three on the far side, two on the near side, forks between them).
 *
 * Each philosopher is a cell: think → take → eat → release → think. `take`
 * needs both neighbouring forks at once, so the net is live (never deadlocks).
 * Every arc gets an explicit orthogonal route; geometry.ts only adds the end
 * points on the node boundaries. The routes are laid out so no two arcs cross.
 * The tall (phone) layout is the wide one transposed.
 *
 *   npm run hero
 */
import { writeFileSync } from 'node:fs';

const N = 5;
const ids = {
  think: (i) => `think_${i}`,
  eat: (i) => `eat_${i}`,
  fork: (i) => `fork_${((i - 1 + N) % N) + 1}`,
  take: (i) => `take_${i}`,
  release: (i) => `release_${i}`,
};

// ---------------------------------------------------------------- model

const places = [];
const transitions = [];
const arcs = [];
for (let i = 1; i <= N; i++) {
  places.push({ id: ids.think(i), initial: 1 }, { id: ids.eat(i), initial: 0 }, { id: ids.fork(i), initial: 1 });
  transitions.push({ id: ids.take(i) }, { id: ids.release(i) });
}
for (let i = 1; i <= N; i++) {
  const [left, right] = [ids.fork(i), ids.fork(i + 1)];
  arcs.push(
    { from: ids.think(i), to: ids.take(i) },
    { from: left, to: ids.take(i) },
    { from: right, to: ids.take(i) },
    { from: ids.take(i), to: ids.eat(i) },
    { from: ids.eat(i), to: ids.release(i) },
    { from: ids.release(i), to: ids.think(i) },
    { from: ids.release(i), to: left },
    { from: ids.release(i), to: right },
  );
}

// ---------------------------------------------------------------- wide layout
// Frame of a far-side cell centred at x = c, forks on the row y = 0 above it:
//
//   fork ─┐         ┌─ fork        y = 0     forks
//         └─[take]──┘              y = 40    take
//   (think)┘      └(eat)           y = 84    think / eat
//      └──[release]──┘             y = 144   release
//   ════════ rail ════════         y = 168   release → forks
//
// Near-side cells are the same cell turned 180° (x → 2c − x, y → FAR − y).

const PITCH = 176; // distance between philosophers along a side
const A = 44; // think / eat offset from the cell centre
const ROW = { take: 40, mid: 84, lane: 124, release: 144, rail: 168 };
const FAR = 356; // near-side fork row (the far side's y = 0 maps here)
const SIDE = 40; // how far the table-end arcs swing out past the corner forks

const nodes = {};
const routes = {};
const node = (id, [x, y], label) => (nodes[id] = { x, y, ...(label && { label }) });
const route = (from, to, pts) => (routes[`${from}>${to}`] = pts);

/**
 * Lays out philosopher i at x = c. `turn` maps the far-side frame onto the
 * table; `forkX` gives the neighbouring forks' x in that frame (null: the fork
 * sits at a table corner and is routed separately).
 */
function cell(i, c, turn, labelSide, [left, right]) {
  const t = (x, y) => turn(c, x, y);
  node(ids.take(i), t(c, ROW.take));
  node(ids.release(i), t(c, ROW.release));
  node(ids.think(i), t(c - A, ROW.mid), labelSide);
  node(ids.eat(i), t(c + A, ROW.mid));
  route(ids.think(i), ids.take(i), [t(c - 8, ROW.mid)]);
  route(ids.take(i), ids.eat(i), [t(c + 8, ROW.mid)]);
  route(ids.eat(i), ids.release(i), [t(c + A, ROW.lane), t(c + 8, ROW.lane)]);
  route(ids.release(i), ids.think(i), [t(c - 8, ROW.lane), t(c - A, ROW.lane)]);
  if (left !== null) {
    route(ids.fork(i), ids.take(i), [t(c - 8, 0)]);
    route(ids.release(i), ids.fork(i), [t(c - 8, ROW.rail), t(left + 10, ROW.rail)]);
  }
  if (right !== null) {
    route(ids.fork(i + 1), ids.take(i), [t(c + 8, 0)]);
    route(ids.release(i), ids.fork(i + 1), [t(c + 8, ROW.rail), t(right - 10, ROW.rail)]);
  }
}

const far = (_c, x, y) => [x, y];
const near = (c, x, y) => [2 * c - x, FAR - y];

// Far side: φ1 φ2 φ3, left to right, forks 1–4 on the row above them.
const forkX = (k) => (k - 1.5) * PITCH;
for (let k = 1; k <= 4; k++) node(ids.fork(k), [forkX(k), 0]);
for (let i = 1; i <= 3; i++) cell(i, (i - 1) * PITCH, far, 'above', [forkX(i), forkX(i + 1)]);

// Near side: φ4 φ5, right to left (clockwise around the table), fork 5 between them.
const nearC = { 4: 1.5 * PITCH, 5: 0.5 * PITCH };
node(ids.fork(5), [PITCH, FAR]);
const inFrame = (i, x) => 2 * nearC[i] - x; // an x on the table, seen from cell i's turned frame
cell(4, nearC[4], near, 'below', [null, inFrame(4, PITCH)]);
cell(5, nearC[5], near, 'below', [inFrame(5, PITCH), null]);

// Table ends: fork 4 (far right) also serves φ4, fork 1 (far left) also serves φ5.
const nearRail = FAR - ROW.rail;
const right = forkX(4) + SIDE;
const left = forkX(1) - SIDE;
route(ids.fork(4), ids.take(4), [
  [right, 0],
  [right, FAR],
  [nearC[4] + 8, FAR],
]);
route(ids.release(4), ids.fork(4), [
  [nearC[4] + 8, nearRail],
  [forkX(4) + 10, nearRail],
]);
route(ids.fork(1), ids.take(5), [
  [left, 0],
  [left, FAR],
  [nearC[5] - 8, FAR],
]);
route(ids.release(5), ids.fork(1), [
  [nearC[5] - 8, nearRail],
  [forkX(1) - 10, nearRail],
]);

const pad = 20;
const wide = {
  viewBox: [left - pad, -24 - pad, right - left + 2 * pad, FAR + 48 + 2 * pad],
  bars: 'horizontal',
  fontSize: 16,
  nodes,
  routes,
};

// ---------------------------------------------------------------- tall layout (transposed)

const swapSide = { above: 'left', below: 'right', left: 'above', right: 'below' };
const transpose = (l) => ({
  viewBox: [l.viewBox[1], l.viewBox[0], l.viewBox[3], l.viewBox[2]],
  bars: l.bars === 'horizontal' ? 'vertical' : 'horizontal',
  fontSize: l.fontSize,
  nodes: Object.fromEntries(
    Object.entries(l.nodes).map(([id, n]) => [id, { x: n.y, y: n.x, ...(n.label && { label: swapSide[n.label] }) }]),
  ),
  routes: Object.fromEntries(Object.entries(l.routes).map(([k, pts]) => [k, pts.map(([x, y]) => [y, x])])),
});

// ---------------------------------------------------------------- write

const labels = Object.fromEntries(
  Array.from({ length: N }, (_, k) => [ids.think(k + 1), { es: `φ${k + 1}`, en: `φ${k + 1}` }]),
);
const hero = {
  $comment:
    'Generated by scripts/hero-net.mjs (npm run hero): edit the script, not this file. Dining philosophers: `net` is the model (semantics in src/domain/petri); `labels` and `layouts` are presentation, with explicit orthogonal arc routes.',
  philosophers: N,
  net: { places, transitions, arcs },
  labels,
  layouts: { wide, tall: transpose(wide) },
};

const isFlat = (v) => Object.values(v).every((x) => typeof x !== 'object' || x === null);
/** JSON with one node, arc or route per line: anything without nested objects stays inline. */
function format(value, indent = '') {
  if (typeof value !== 'object' || value === null) return JSON.stringify(value);
  const inline = isFlat(value) || (Array.isArray(value) && value.every((x) => Array.isArray(x) && isFlat(x)));
  if (inline) return JSON.stringify(value).replace(/([,:])(?=\S)/g, '$1 ');
  const inner = indent + '  ';
  const [open, close] = Array.isArray(value) ? ['[', ']'] : ['{', '}'];
  const entries = Array.isArray(value)
    ? value.map((v) => inner + format(v, inner))
    : Object.entries(value).map(([k, v]) => `${inner}${JSON.stringify(k)}: ${format(v, inner)}`);
  return `${open}\n${entries.join(',\n')}\n${indent}${close}`;
}

writeFileSync(new URL('../src/data/petri-hero.json', import.meta.url), format(hero) + '\n');
console.log(`wrote src/data/petri-hero.json (${places.length} places, ${arcs.length} arcs)`);
