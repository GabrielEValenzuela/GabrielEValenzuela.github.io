/**
 * Infrastructure adapter: BibTeX text → domain Publications.
 * Minimal BibTeX parser for build-time rendering of publications.
 * Handles @type{key, field = {nested {braces}} | "quoted" | number | macro, ...}
 * plus % line comments, @comment/@preamble/@string (skipped) and a few LaTeX accents.
 * Not a full BibTeX implementation, and it doesn't try to be.
 */

import type { Publication } from '../../domain/academic/publication';
import type { Lang } from '../../domain/shared/i18n';

/** biblatex `langid` values → site languages. */
const LANGIDS: Record<string, Lang> = { spanish: 'es', english: 'en', es: 'es', en: 'en' };

const ACCENTS: Record<string, Record<string, string>> = {
  "'": { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' },
  '`': { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' },
  '"': { a: 'ä', e: 'ë', i: 'ï', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' },
  '~': { n: 'ñ', N: 'Ñ', a: 'ã', o: 'õ' },
};

/** Turns LaTeX-ish field text into plain Unicode. */
export function cleanLatex(s: string): string {
  return s
    .replace(/\{?\\([`'"~])\{?\\?([A-Za-z])\}?\}?/g, (m, acc: string, ch: string) => ACCENTS[acc]?.[ch] ?? m)
    .replace(/\\&/g, '&')
    .replace(/--/g, '–')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatAuthor(a: string): string {
  const name = cleanLatex(a);
  const [last, first] = name.split(',').map((x) => x.trim());
  return first ? `${first} ${last}` : name;
}

export function parseBibtex(src: string): Publication[] {
  // Drop whole-line % comments only: a "%" inside a field value (e.g. "%20" in a URL)
  // is content, not a comment.
  const text = src.replace(/^[ \t]*%.*$/gm, '');
  const entries: Publication[] = [];
  let i = 0;

  while ((i = text.indexOf('@', i)) !== -1) {
    const head = /^@\s*([A-Za-z]+)\s*([{(])/.exec(text.slice(i));
    if (!head) {
      i++;
      continue;
    }
    const type = head[1]!.toLowerCase();
    const open = head[2]!;
    const close = open === '{' ? '}' : ')';
    const pos = i + head[0].length;

    // Find the delimiter closing the entry, ignoring anything inside {...}.
    let braces = 0;
    let end = pos;
    for (; end < text.length; end++) {
      const c = text[end];
      if (open === '{') {
        if (c === '{') braces++;
        else if (c === '}') {
          if (braces === 0) break;
          braces--;
        }
      } else {
        if (c === '{') braces++;
        else if (c === '}') braces--;
        else if (c === close && braces === 0) break;
      }
    }
    const body = text.slice(pos, end);
    end++;
    i = end;
    if (['comment', 'preamble', 'string'].includes(type)) continue;

    const comma = body.indexOf(',');
    const key = (comma === -1 ? body : body.slice(0, comma)).trim();
    const fields = parseFields(comma === -1 ? '' : body.slice(comma + 1));
    entries.push(toEntry(type, key, fields));
  }
  return entries;
}

function parseFields(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  let p = 0;
  const ws = () => {
    while (p < s.length && /[\s,]/.test(s[p]!)) p++;
  };
  while (p < s.length) {
    ws();
    const m = /^([A-Za-z][\w:-]*)\s*=\s*/.exec(s.slice(p));
    if (!m) break;
    const name = m[1]!.toLowerCase();
    p += m[0].length;
    let value = '';
    // value: parts joined with #
    for (;;) {
      ws();
      const c = s[p];
      if (c === '{') {
        let depth = 1;
        const start = ++p;
        while (p < s.length && depth > 0) {
          if (s[p] === '{') depth++;
          else if (s[p] === '}') depth--;
          p++;
        }
        value += s.slice(start, p - 1);
      } else if (c === '"') {
        let depth = 0;
        const start = ++p;
        while (p < s.length && !(s[p] === '"' && depth === 0)) {
          if (s[p] === '{') depth++;
          else if (s[p] === '}') depth--;
          p++;
        }
        value += s.slice(start, p);
        p++;
      } else {
        const t = /^[^,#\s]+/.exec(s.slice(p));
        value += t ? t[0] : '';
        p += t ? t[0].length : 1;
      }
      while (p < s.length && /\s/.test(s[p]!)) p++;
      if (s[p] === '#') {
        p++;
        continue;
      }
      break;
    }
    out[name] = value;
  }
  return out;
}

function toEntry(type: string, key: string, f: Record<string, string>): Publication {
  const year = Number.parseInt(f.year ?? '', 10);
  return {
    type,
    key,
    authors: (f.author ?? '')
      .split(/\s+and\s+/)
      .filter(Boolean)
      .map(formatAuthor),
    title: cleanLatex(f.title ?? ''),
    language: LANGIDS[(f.langid ?? '').trim().toLowerCase()] ?? null,
    year: Number.isFinite(year) ? year : null,
    venue: cleanLatex(f.journal ?? f.booktitle ?? f.school ?? f.institution ?? f.publisher ?? f.howpublished ?? ''),
    doi: f.doi?.trim() || null,
    url: f.url?.trim() || null,
    related: (f.related ?? '')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean),
  };
}
