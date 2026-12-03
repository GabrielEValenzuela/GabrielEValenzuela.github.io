# CLAUDE.md

Personal academic site of Gabriel E. Valenzuela. Static Astro site deployed to GitHub Pages.

## Stack
- Astro 7 (static output), TypeScript strict, plain CSS with custom properties.
- No Tailwind, no UI kit, no React. No client JS except the hero Petri net (GSAP, dynamic-imported).
- Fonts are self-hosted via Fontsource: Newsreader (headings), Atkinson Hyperlegible Next (body), JetBrains Mono (meta).
- Vitest for pure logic (`src/lib/*.test.ts`).

## Commands
- `npm run dev` starts the dev server at http://localhost:4321
- `npm run build` runs `astro check` and then the build to `dist/`. Both must pass with zero errors or warnings.
- `npm test` runs Vitest.
- `npm run preview` serves `dist/`.
- `npm run verify` runs the Playwright checks (screenshots, console errors, links, reduced motion, keyboard). It needs `preview` running and `npx playwright install chromium` done once.

## Content model (single source of truth: `src/data/`)
| File | Shape |
|---|---|
| `profile.yaml` | name, roles {es,en}, affiliations, contact, links, bio {es,en} |
| `news.yaml` | `[{date: YYYY-MM-DD, es, en, link?}]`. Home shows the latest 5. |
| `teaching.yaml` | courses: code, name {es,en}, institution, semester, role {es,en}, link |
| `students.yaml` | name, role (adscripto/ayudante/tesista), period, topic {es,en}, repo?, photo? |
| `projects.yaml` | id, title, status, summary {es,en}, links. PetriNet Studio goes first. |
| `publications.bib` | BibTeX, parsed at build by `src/lib/bib.ts`, grouped by year |
| `cv.yaml` | sections of dated entries, rendered at `/cv` (+ print stylesheet) |
| `petri-hero.json` | hero net: places, transitions, arcs (weights), initial marking, layout |

Types and loaders are in `src/lib/data.ts`. Add fields there first.
Unknown information is marked `TODO:`. **Never invent publications or facts.**

## Conventions
- i18n: Spanish is the default at `/` (Argentine voseo: "mirá", "escribime"), English is at `/en/`.
  The route pairs are in `src/i18n/routes.ts`, and UI strings in `src/i18n/ui.ts`.
- Pages are thin. `src/pages/**` passes `lang` to a view in `src/components/views/`.
- Petri net semantics live only in `src/lib/petri.ts` (pure, tested). The animation in
  `src/scripts/petri-anim.ts` must call `enabled()`/`fire()` and never re-implement them.
- Design rules are in `DESIGN.md`: one accent color, no card grids, no emoji, no decorative motion.
- Colors come only from tokens in `src/styles/tokens.css`. Never hard-code hex values in components.
- Commits are small and conventional (`feat(scope): …`, `fix: …`, `chore: …`).
