# CLAUDE.md

Personal academic site of Gabriel E. Valenzuela. Static Astro site on GitHub Pages.
Read **PRODUCT.md** (who it is for) and **DESIGN.md** (visual system) before changing UI.

## Stack
- Astro 7 (static output), TypeScript strict, plain CSS with custom properties.
- No Tailwind, UI kit or React. The only client JS is the hero Petri net (GSAP, dynamic-imported).
- zod (`astro/zod`) validates content at the boundary. Vitest covers logic and architecture.

## Commands
- `npm run dev` starts the dev server at http://localhost:4321
- `npm test` runs Vitest (domain rules, boundary validation, net geometry, architecture rules)
- `npm run build` runs `astro check` and `astro build`. Both must finish with 0 errors, 0 warnings and 0 hints.
- `npm run preview` serves `dist/`, and `npm run verify` runs Playwright checks against it (`BASE_URL` to override)
- `npm run og` regenerates `public/og.png`

## Architecture (DDD, clean layers)
```
src/
  domain/            pure model and rules, no I/O, no framework
    shared/          Lang, Localized, IsoDate, Section, Reference, isPlaceholder
    petri/           bounded context: P/T net semantics (enabled, fire, validate)
    academic/        bounded context: profile, news, teaching, mentoring, research, publication, cv
  infrastructure/    adapters: src/data/* → domain objects
    content/         YAML repository + zod schemas (placeholder links → null)
    bibtex/          BibTeX parser → Publication[]
    petri/           hero net loader (model + layouts), validated
  application/       queries.ts: the questions pages ask (getLatestNews, getResearch, …)
  ui/                presentation: layouts, components, views, i18n, styles, petri figure + animation
  pages/             Astro routing only: each page passes `lang` to a view
  data/              content (the "database")
```
**Dependency rule** (enforced by `src/architecture.test.ts`):
- `domain` imports nothing outside `domain`.
- `infrastructure` imports `domain` and `data`.
- `application` imports `domain` and `infrastructure`.
- `ui` and `pages` import `application`, `domain` and `ui`, never `infrastructure`.

Client code (`ui/petri/animate.ts`) may import only `domain` and pure `ui` modules. It reads the
net from the page, so no content or YAML code reaches the browser.

## Content model
All facts live in `src/data/`. Shapes are defined by `src/infrastructure/content/schemas.ts`.
Unknown information is marked `TODO:`: placeholder text renders as a visible gap, and placeholder links are hidden.
**Never invent publications, dates or facts.**

## Conventions
- New content field: add it to the domain type, then the zod schema, then the data file, then the view.
- New page: add a `Section` (domain/shared), its routes (`ui/i18n/routes.ts`), strings, a view and two thin pages.
- Spanish (Argentine voseo) is the default locale at `/`, English is at `/en/`. All UI copy lives in `ui/i18n/strings.ts`.
- Styling: tokens in `ui/styles/tokens.css` only. No hex values in components. Mono is for data only.
- Petri net semantics live only in `domain/petri/net.ts`. Drawing lives in `ui/petri/geometry.ts`, whose tests
  enforce orthogonal arcs and label clearance. Changing `src/data/petri-hero.json` layouts must keep `npm test` green.
- Commits are small and conventional (`feat(scope): …`, `refactor: …`, `fix: …`).
