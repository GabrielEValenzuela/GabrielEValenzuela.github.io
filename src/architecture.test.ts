/**
 * Dependency rule (DDD / clean architecture):
 *   domain          → nothing outside domain
 *   infrastructure  → domain
 *   application     → domain, infrastructure
 *   ui, pages       → application, domain (types), ui; never infrastructure directly
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname, sep } from 'node:path';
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

const allowed: Record<string, string[]> = {
  domain: ['domain'],
  infrastructure: ['domain', 'infrastructure', 'data'],
  application: ['domain', 'infrastructure', 'application'],
  ui: ['application', 'domain', 'ui'],
  pages: ['application', 'domain', 'ui'],
};

describe('architecture', () => {
  for (const [layer, ok] of Object.entries(allowed)) {
    it(`${layer} only depends on ${ok.join(', ')}`, () => {
      const violations = files(join(SRC, layer))
        .filter((f) => !f.endsWith('.test.ts'))
        .flatMap((f) => importsOf(f).filter((i) => !ok.includes(layerOf(i))).map((i) => `${relative(SRC, f)} → ${relative(SRC, i)}`));
      expect(violations).toEqual([]);
    });
  }
});
