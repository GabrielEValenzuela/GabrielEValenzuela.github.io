---
name: add-news
description: Appends a bilingual (es/en) entry dated today to src/data/news.yaml from a short Spanish note. Use when the user says "agregá una novedad", "sumá una novedad", "nueva novedad", "publicá en novedades", "agregá a news", "add a news item" or "add news", or pastes a short announcement and asks to put it on the site.
---

# add-news

Turns a short Spanish note into one entry in `src/data/news.yaml`. The home page shows the latest 5 entries, sorted by date.

## Steps

1. **Get today's date** in `YYYY-MM-DD` (Argentina time, UTC−3). Use the date given in the
   conversation context or run `date +%F`. If the user names another date ("el 12 de marzo"), use that one.
2. **Write the Spanish text** (`es`):
   - Keep the user's meaning and facts. Do not add claims, numbers or names they did not give.
   - Use one sentence, or two at most, in the first person, with Argentine voseo where it applies ("mirá", "escribime"),
     past tense for things that happened ("Presenté…", "Comenzó…"), and a final period.
   - Fix typos and capitalization only.
3. **Write the English text** (`en`): a faithful, natural translation in the same person and tense.
   Keep proper nouns as they are (FCEFyN–UNC, UNLP, LAC, PetriNet Studio). Translate course
   names as in `src/data/teaching.yaml` (e.g. "Sistemas Operativos I" → "Operating Systems I").
4. **Add `link`** only if the note includes a URL, or clearly refers to a section of the site.
   Use a section key: `home | research | publications | teaching | students | cv`.
5. **Append** the entry at the **top** of the list in `src/data/news.yaml`, right after the header
   comments. Keep 2-space indentation and quote the date and any value that contains `:`:
   ```yaml
   - date: "2026-12-03"
     es: Presenté PetriNet Studio en las jornadas del LAC.
     en: I presented PetriNet Studio at the LAC workshop.
     link: research
   ```
   Do not edit or reorder the existing entries.
6. **Verify**: run `npx vitest run src/infrastructure`. It loads `news.yaml` through its schema and fails on a bad date, a missing language or an unknown link.
7. **Report**: show the user the new entry. Commit only if they ask
   (`feat(news): <short es summary>`).

## Don'ts
- Don't invent dates, places or results.
- Don't use emoji or exclamation marks (see `DESIGN.md`).
- Don't touch other data files.
