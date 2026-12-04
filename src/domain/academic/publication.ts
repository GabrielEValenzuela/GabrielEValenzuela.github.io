import type { Lang } from '../shared/i18n';

export interface Publication {
  readonly key: string;
  readonly type: string;
  readonly title: string;
  /** Language the work is written in (BibTeX `langid`), for correct pronunciation and hyphenation. */
  readonly language: Lang | null;
  readonly authors: readonly string[];
  readonly year: number | null;
  readonly venue: string;
  readonly doi: string | null;
  readonly url: string | null;
  /** Keys of other publications that are the same work published elsewhere. */
  readonly related: readonly string[];
}

/** A work as shown to readers: its main publication plus other venues where it appeared. */
export interface Work extends Publication {
  readonly versions: readonly Publication[];
  /** Year the work first appeared, across all its versions (used to place it in the list). */
  readonly firstYear: number | null;
}

/** Canonical link: the DOI resolver when there is a DOI, else the URL. */
export const publicationHref = (p: Publication): string | null => (p.doi ? `https://doi.org/${p.doi}` : p.url);

/**
 * Folds versions of the same work into one entry: a publication referenced by
 * another one's `related` is shown under it instead of on its own.
 */
export function foldVersions(pubs: readonly Publication[]): Work[] {
  const byKey = new Map(pubs.map((p) => [p.key, p]));
  const nested = new Set(pubs.flatMap((p) => p.related));
  return pubs
    .filter((p) => !nested.has(p.key))
    .map((p) => {
      const versions = p.related.flatMap((k) => (byKey.has(k) ? [byKey.get(k)!] : []));
      const years = [p, ...versions].map((v) => v.year).filter((y): y is number => y !== null);
      return { ...p, versions, firstYear: years.length ? Math.min(...years) : null };
    });
}

/** Year used to place an entry: when a work first appeared, else its own year. */
const placeYear = (p: Publication | Work): number | null => ('firstYear' in p ? p.firstYear : p.year);

/** Newest year first, undated last; titles alphabetical within a year. */
export function groupByYear<T extends Publication>(pubs: readonly T[]): { year: number | null; items: T[] }[] {
  const byYear = new Map<number | null, T[]>();
  for (const p of pubs) byYear.set(placeYear(p), [...(byYear.get(placeYear(p)) ?? []), p]);
  return [...byYear.entries()]
    .sort(([a], [b]) => (b ?? -Infinity) - (a ?? -Infinity))
    .map(([year, items]) => ({ year, items: items.sort((x, y) => x.title.localeCompare(y.title)) }));
}
