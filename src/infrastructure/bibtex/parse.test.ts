import { describe, expect, it } from 'vitest';
import { cleanLatex, parseBibtex } from './parse';

// Fixture only: NOT real publications.
const FIXTURE = String.raw`
% a comment line with @fake{ignored,}
@string{ conf = "Fixture Conference" }
@article{doe2024,
  author  = {Doe, Jane and P{\'e}rez, Juan},
  title   = {On {P}etri Nets and {\"U}ber-Things},
  journal = "Journal of Fixtures",
  year    = 2024,
  doi     = {10.0000/fixture.1},
}
@inproceedings(roe2022,
  author    = {Richard Roe},
  title     = "Bounded buffers -- revisited",
  booktitle = {Proc. of Fixtures} # { 2022},
  year      = {2022},
  url       = {https://example.org/roe}
)
@misc{nodate, title = {Undated note}}
`;

describe('parseBibtex', () => {
  const entries = parseBibtex(FIXTURE);

  it('parses entries, skipping comments and @string', () => {
    expect(entries.map((e) => e.key)).toEqual(['doe2024', 'roe2022', 'nodate']);
  });

  it('normalizes authors, titles and venues', () => {
    const [doe, roe] = entries;
    expect(doe!.authors).toEqual(['Jane Doe', 'Juan Pérez']);
    expect(doe!.title).toBe('On Petri Nets and Über-Things');
    expect(doe!.venue).toBe('Journal of Fixtures');
    expect(doe!.doi).toBe('10.0000/fixture.1');
    expect(doe!.year).toBe(2024);
    expect(roe!.title).toBe('Bounded buffers – revisited');
    expect(roe!.venue).toBe('Proc. of Fixtures 2022');
    expect(roe!.url).toBe('https://example.org/roe');
  });

  it('keeps % inside field values (URL-encoded links)', () => {
    const [a, b] = parseBibtex(String.raw`
@misc{a, title = {A}, url = {https://x.org/ingenieria%20de%20software/1.pdf}, year = {2026}}
  % a comment line
@misc{b, title = {B}, year = {2025}}`);
    expect(a!.url).toBe('https://x.org/ingenieria%20de%20software/1.pdf');
    expect(b!.title).toBe('B');
  });

  it('maps langid to a site language', () => {
    const [es, en, none] = parseBibtex(
      '@misc{a, langid = {spanish}} @misc{b, langid = {english}} @misc{c, title = {C}}',
    );
    expect([es!.language, en!.language, none!.language]).toEqual(['es', 'en', null]);
  });

  it('reads related keys', () => {
    const [p] = parseBibtex('@article{a, title = {A}, related = {b, c}}');
    expect(p!.related).toEqual(['b', 'c']);
  });

  it('returns [] for an empty or comment-only file', () => {
    expect(parseBibtex('% nothing here\n')).toEqual([]);
  });
});

describe('cleanLatex', () => {
  it('handles common accents and escapes', () => {
    expect(cleanLatex(String.raw`Mart{\'\i}n \& Pe\~na`)).toBe('Martín & Peña');
  });
});
