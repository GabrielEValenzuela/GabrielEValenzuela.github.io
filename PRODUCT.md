# PRODUCT

What this site is for, who uses it, and how we know it works. Design decisions
(DESIGN.md) and code structure (CLAUDE.md) follow from this file.

## Mode
**Read.** Visitors come to find out something specific and leave. Success is
finding it within seconds, not time on page. Ambition shows as precision and
restraint. The one expressive element is the hero Petri net.

## Visitors and their jobs
Listed by frequency. Each job maps to the place on the site that answers it.

| Visitor | Job ("I want to…") | Answered by |
|---|---|---|
| **Student** (AyED, SO I) | find course materials; ask a question | Home → *Materias*; `/docencia` (materials link per course, how to ask) |
| **Prospective thesis student / assistant** | see what Gabi works on and whether to get in touch | `/investigacion`, `/alumnos` (invitation to write), primary action *Escribime* |
| **Academic peer** | understand the research and read the papers | Home → *Investigación en curso*; `/investigacion`; `/publicaciones` (+ ResearchGate) |
| **Evaluation committee** | check the record, print it | `/cv` (printable), affiliations, profiles |

## Primary action
**Email** (*Escribime* / *Email me*). Every job above ends in either a link
(materials, papers, CV) or an email. Only one action gets the filled button.

## Content principles
- **Real facts only.** Nothing invented. Unknown data stays as a visible `TODO:`
  placeholder until it is filled in. Placeholder links are hidden.
- **One source of truth.** Everything lives in `src/data/`. Pages never hard-code facts.
- **Bilingual by construction.** Every visible text exists in `es` and `en`, and the
  build fails if one is missing.
- **Fresh signals.** Home shows the five latest news items. A stale site reads as an inactive researcher.

## Success checks
- A student reaches the materials for their course in **≤ 2 clicks** from home.
- The email address is visible **without scrolling** on home at 1280×800 and 390×844.
- The CV prints on A4 with no navigation, footer or cut entries.
- Lighthouse Performance, Accessibility and SEO ≥ 95. No console errors. Fully keyboard-operable.

## Out of scope (for now)
Blog, search, comments, analytics, contact forms (email is enough), CMS.
