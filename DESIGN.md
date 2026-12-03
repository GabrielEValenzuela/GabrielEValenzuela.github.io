# DESIGN

## Purpose
An authoritative, easy-to-scan record of who Gabriel E. Valenzuela ("Gabi") is,
what they teach and research, and how to reach them. It is the page a committee
opens next to a CV, and the page a student opens to find a course link.

## Audience
1. **Students** (AyED, SO I) look for course info, contact details and thesis/adscripción topics.
2. **Academic peers** look for research focus, publications and the project (PetriNet Studio).
3. **Evaluation committees** look for the CV, affiliations and track record, and often print it.

## Tone
Technical, sober, editorial. A well-set journal page, not a startup landing page.
Text first, as in the classic academic homepage, but with deliberate typography.

**One bold move:** a live Petri net in the hero. It uses textbook notation
(circles, bars, arrows, black dots) and correct firing semantics, and models the
bounded-buffer producer/consumer taught in the concurrency courses.
It is the only thing on the site that moves.

## Typography
| Role | Face | Why |
|---|---|---|
| Headings | **Newsreader** (variable, `opsz`) | Editorial serif with character at display sizes, and quiet at small sizes. |
| Body | **Atkinson Hyperlegible Next** (variable) | Designed for legibility, which suits a teacher's site and low-vision readers. |
| Meta / data | **JetBrains Mono** (variable) | Dates, course codes, places and transitions in the net. Signals "technical". |

- Body 18px (1.125rem), line-height 1.6, measure ≤ 68ch.
- Modular scale 1.25: 0.8 / 1 / 1.25 / 1.563 / 1.953 / 2.441 / 3.052rem.
- Headings: tight leading (1.1), slight negative tracking at display sizes, weight 500.
- Mono metadata: 0.8rem, uppercase only for short section labels, with letter-spacing 0.06em.
- All fonts are self-hosted via Fontsource. Only latin + latin-ext subsets ship to the client.

## Color
Dominant neutral "paper and ink" with **one** sharp accent: *signal vermilion*.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#F7F5F0` | `#121214` | background |
| `--ink` | `#17171A` | `#ECE9E2` | text, net strokes, tokens |
| `--muted` | `#55555C` (6.8:1) | `#A3A09A` (7.2:1) | metadata, captions |
| `--rule` | `#D8D4CA` | `#2E2E33` | hairlines (decorative) |
| `--accent` | `#C2360F` (5.0:1) | `#FF7A52` (7.3:1) | firing transition, link hover/focus, current nav, focus ring |

The accent is rare on purpose. If it appears more than a few times per screen, remove some.
Petri net tokens are ink-colored, so they are black dots in light mode, as in a real net.
Themes follow `prefers-color-scheme`.

## Layout
- A single editorial column (max ~68ch for prose), with a **margin index** on wide
  screens: a narrow left column of mono labels (dates, years, course codes). On
  narrow screens it collapses to the line above each item.
- Sections are separated by hairline rules and generous vertical space (`--space-xl`).
- Lists, not card grids. No shadows, gradients, blur, rounded "cards" or emoji.
- Home hero: name, roles and bio on the left, the net on the right (≥ 960px). Stacked below that.

## Motion
- Only the Petri net animates (GSAP). It pauses when offscreen, on hover and on focus.
  Under `prefers-reduced-motion: reduce` it does not move and GSAP is not loaded.
- Everything else uses at most 150ms CSS transitions on color and underline offset.

## Accessibility (WCAG 2.2 AA)
- Contrast is AA or better for all text tokens in both themes (ratios above).
- Skip link, landmarks (`header`, `nav`, `main`, `footer`), and `lang` per page (`es-AR` / `en`).
- A visible 2px accent focus ring with 3px offset, and `:focus-visible` only.
- Target size ≥ 24×24px for nav and links in lists.
- The net has `role="img"` and a localized `aria-label` describing the model.

## Avoid
Inter, Roboto, Arial, Space Grotesk, purple gradients, glassmorphism, generic card
grids, emoji, decorative motion, icon soup.
