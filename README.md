# Gabriel E. Valenzuela · academic website

A static, bilingual (ES default / EN) academic homepage built with Astro and deployed to GitHub Pages.
The home page features an animated Petri net: a bounded-buffer producer/consumer with real firing semantics.

- Spanish: `/`, `/cv/`, `/investigacion/`, `/docencia/`, `/alumnos/`, `/publicaciones/`
- English: `/en/`, `/en/cv/`, `/en/research/`, `/en/teaching/`, `/en/students/`, `/en/publications/`

## Quick start
```sh
npm install
npm run dev        # http://localhost:4321
npm test           # Vitest (domain rules, content validation, net geometry, architecture)
npm run build      # astro check + static build into dist/
npm run preview    # serve dist/
```

## Editing content
All content lives in **`src/data/`**. Edit the files there and you never need to touch a page.
Every file is validated when the site builds: a missing language, a malformed date or a bad URL fails the build
with the file name and field. Anything still marked `TODO:` renders as a visible placeholder, and placeholder links are hidden.
To list what is left: `grep -rn "TODO" src/data astro.config.mjs`.

### Add a news item
Add an entry to `src/data/news.yaml`. Order doesn't matter (the site sorts by date), and the home page shows the latest 5.
```yaml
- date: "2026-12-03"            # YYYY-MM-DD, quoted
  es: Presenté PetriNet Studio en las jornadas del LAC.
  en: I presented PetriNet Studio at the LAC workshop.
  link: research                 # optional: a URL or a section (home|research|publications|teaching|students|cv)
```
With Claude Code you can just say *"agregá una novedad: …"* and the `add-news` skill
(`.claude/skills/add-news/`) will write both languages and today's date.

### Add a student
Add an entry to `src/data/students.yaml`:
```yaml
- name: Nombre Apellido
  role: tesista                  # adscripto | ayudante | tesista
  period: 2026–
  topic:
    es: Verificación de redes de Petri temporizadas
    en: Verification of timed Petri nets
  repo: https://github.com/...   # optional
  photo: null                    # optional, path under public/
```

### Add a publication
Paste the BibTeX entry into `src/data/publications.bib`. Entries are grouped by `year`.
A `doi` (preferred) or `url` turns the title into a link, and LaTeX accents such as `{\'a}` are converted.
```bibtex
@inproceedings{valenzuela2027petrinet,
  author    = {Valenzuela, Gabriel E. and Micolini, Orlando and Thomas, Pablo},
  title     = {{PetriNet Studio}: ...},
  booktitle = {...},
  year      = {2027},
  doi       = {10.xxxx/xxxxx}
}
```

### Other files
| File | What |
|---|---|
| `profile.yaml` | name, headline (hero sentence), roles, affiliations, email, links (GitHub, ResearchGate, ORCID, Scholar, LinkedIn), bio, interests |
| `teaching.yaml` | courses (name, role, institution, `program` = official syllabus, `materials` = repo or slides) |
| `projects.yaml` | research projects. The first one is featured (PetriNet Studio). |
| `cv.yaml` | CV sections, rendered at `/cv/` and printable (the print stylesheet hides nav and footer, and prints URLs) |
| `petri-hero.json` | the hero net (places, transitions, weighted arcs, initial marking, layout) |

## Deploy
1. Create a repo named **`<username>.github.io`** and push `main`.
2. Set `SITE_URL` in `astro.config.mjs` to `https://<username>.github.io`.
3. In the repo, go to **Settings → Pages → Source: GitHub Actions**.
   `.github/workflows/deploy.yml` runs the tests, then builds with `withastro/action` and deploys.

## Quality checks
```sh
npx playwright install chromium   # once
npm run preview &                 # in another terminal
npm run verify                    # screenshots → screenshots/, console, links, motion, keyboard
npm run og                        # regenerate public/og.png from the home hero
```

See `PRODUCT.md` for audiences and goals, `DESIGN.md` for the visual system and `CLAUDE.md` for architecture and conventions.
