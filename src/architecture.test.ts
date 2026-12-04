/**
 * Hexagonal architecture rules, enforced on every test run.
 *
 *   domain          → domain only (pure model and rules)
 *   application     → domain, application (use cases + ports)
 *   infrastructure  → domain, application ports, data (adapters)
 *   composition     → application, infrastructure (the only place that wires them)
 *   ui, pages       → composition, application types, domain types, ui
 *
 * Client code shipped to the browser may import only the domain and its own
 * geometry, never content, adapters or the composition root.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname);
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|astro)$/.test(f) ? [p] : [];
  });

const layerOf = (p: string) => relative(SRC, p).split(sep)[0]!;
const importsOf = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/(?:import|from)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)]
    .map((m) => resolve(dirname(file), m[1]!))
    .filter((p) => p.startsWith(SRC));
const sources = (dir: string) => files(join(SRC, dir)).filter((f) => !f.endsWith('.test.ts'));
const violationsOf = (fileList: string[], ok: (target: string) => boolean) =>
  fileList.flatMap((f) =>
    importsOf(f)
      .filter((i) => !ok(i))
      .map((i) => `${relative(SRC, f)} → ${relative(SRC, i)}`),
  );

const allowed: Record<string, string[]> = {
  domain: ['domain'],
  application: ['domain', 'application'],
  infrastructure: ['domain', 'application', 'infrastructure', 'data'],
  composition: ['application', 'infrastructure', 'composition'],
  ui: ['composition', 'application', 'domain', 'ui'],
  pages: ['composition', 'application', 'domain', 'ui'],
};

describe('architecture', () => {
  for (const [layer, ok] of Object.entries(allowed)) {
    it(`${layer} only depends on ${ok.join(', ')}`, () => {
      expect(violationsOf(sources(layer), (i) => ok.includes(layerOf(i)))).toEqual([]);
    });
  }

  it('infrastructure only uses the application ports, not its use cases', () => {
    const app = join(SRC, 'application');
    const ports = join(app, 'ports');
    expect(violationsOf(sources('infrastructure'), (i) => !i.startsWith(app) || i === ports)).toEqual([]);
  });

  it('browser code (Petri animation) imports only the domain and its geometry', () => {
    const client = [join(SRC, 'ui', 'petri', 'animate.ts')];
    const ok = (i: string) => layerOf(i) === 'domain' || i === join(SRC, 'ui', 'petri', 'geometry');
    expect(violationsOf(client, ok)).toEqual([]);
  });
});
