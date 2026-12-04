export interface Publication {
  readonly key: string;
  readonly type: string;
  readonly title: string;
  readonly authors: readonly string[];
  readonly year: number | null;
  readonly venue: string;
  readonly doi: string | null;
  readonly url: string | null;
}

/** Canonical link: the DOI resolver when there is a DOI, else the URL. */
export const publicationHref = (p: Publication): string | null =>
  p.doi ? `https://doi.org/${p.doi}` : p.url;

/** Newest year first, undated last; titles alphabetical within a year. */
export function groupByYear(pubs: readonly Publication[]): { year: number | null; items: Publication[] }[] {
  const byYear = new Map<number | null, Publication[]>();
  for (const p of pubs) byYear.set(p.year, [...(byYear.get(p.year) ?? []), p]);
  return [...byYear.entries()]
    .sort(([a], [b]) => (b ?? -Infinity) - (a ?? -Infinity))
    .map(([year, items]) => ({ year, items: items.sort((x, y) => x.title.localeCompare(y.title)) }));
}
