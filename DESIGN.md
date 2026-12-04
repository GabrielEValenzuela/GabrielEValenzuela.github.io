# DESIGN

Visual system for the site. Product context (audiences, jobs, primary action) is
in PRODUCT.md. This file is the locked system: tools and skills follow it.

## Tone
Technical, sober, editorial: a well-set journal page, not a landing page.
Text first. **One expressive element:** the live Petri net in the hero. It uses
textbook notation and correct semantics, and models the bounded-buffer
producer/consumer taught in the concurrency courses. It is the only thing on the site that moves.

## Typography
| Role | Face | Use |
|---|---|---|
| Display | **Newsreader** (variable, `opsz`) | Headings, the name, project titles |
| Body / UI | **Atkinson Hyperlegible Next** (variable) | Text, navigation, buttons, labels, diagram labels |
| Data | **JetBrains Mono** (variable) | Dates, course codes, years, counts. **Data only**, never as a "technical" costume |

- Body 18px, line-height 1.6, measure ≤ 68ch. Scale 1.25: 0.8 / 1 / 1.25 / 1.563 / 1.953 / 2.441 / 3.052rem.
- Headings use one weight (500), tight leading and slight negative tracking at display sizes.
- **No eyebrows or kickers:** no tracked uppercase labels above headings. The heading carries its own weight.
- Every section heading contains a noun ("Materias", "Investigación en curso", not "Explorá").

## Color
Neutral paper and ink with **one** accent, *signal vermilion*.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#F7F5F0` | `#121214` | background |
| `--ink` | `#17171A` | `#ECE9E2` | text, net strokes, tokens, primary button |
| `--muted` | `#55555C` (6.8:1) | `#A3A09A` (7.2:1) | secondary text, arcs |
| `--rule` | `#D8D4CA` | `#2E2E33` | header and footer rules, scrollbar |
| `--accent` | `#C2360F` (5.0:1) | `#FF7A52` (7.3:1) | firing transition, link hover, current nav item, focus ring, selection |

The accent is editorial, not a signal system: one or two uses per screen.
Browser surfaces (selection, caret, scrollbar, focus ring) use the palette too.

## Layout
- One capped container (72rem). Gutters grow at wide sizes; the measure does not.
- Sections put the heading in a left column (12rem) on wide screens and content
  on the right. The heading stacks above the content on narrow screens.
- Lists put the data (date, code, year) first, then the content.
- **Group with space, not lines.** The gap between items is at least twice the gap within one.
  Rules are only used under the header and above the footer.
- No card grids, shadows, gradients, blur, rounded boxes, emoji or middle-dot meta strings.
- One primary button style (filled ink) and one quiet style (outlined). Only the primary action is filled.

## The Petri net
- Places are circles, transitions are filled bars, tokens are ink dots, arcs carry arrowheads.
- **Orthogonal arcs** with rounded elbows. Each arc has its own attach point on a
  bar side, fanned at L·k/(N+1). No diagonals and no shared strokes.
- Two hand-authored layouts: **wide** (horizontal bars, desktop) and **tall**
  (vertical bars, phones ≤ 40rem). The tall one keeps labels ≥ 11px on a 320px screen.
- Labels are set in the body face with a paper-coloured halo. Their positions are verified by tests (inside the
  frame, clear of nodes, arcs and each other).
- Accent appears on the firing transition only.
- Accessible SVG: `role="img"` with `<title>` and `<desc>` referenced by `aria-labelledby`.

## Motion
- Only the net moves. It pauses offscreen, on hover, on focus and when the tab is hidden.
  Under `prefers-reduced-motion: reduce` it stays static and GSAP is not loaded.
- Everything else uses CSS transitions of at most 150ms on color, plus a 1px press on buttons.
  No `transition: all` and no layout properties are animated.

## Accessibility (WCAG 2.2 AA)
- Text contrast is AA or better in both themes.
- Skip link, landmarks and `lang` on every page (`es-AR` / `en`).
- A 2px accent focus ring with 3px offset, shown instantly. Buttons are ≥ 44px tall.
- No horizontal scroll and no clipped content at 320px or at 200% zoom (checked by `npm run verify`).

## Skills audit (2026-12-03)
Design skills reviewed against this system. Their rules were adopted only where they don't
contradict PRODUCT.md or this file.

| Skill | Adopted | Rejected (why) |
|---|---|---|
| **Hallmark** (Floor) | no eyebrows or tracked caps; no middle-dot meta strings or arrows glued to links; no decorative status dots; `overflow-x: clip` on html and body; hero = headline + one sentence + action, about 80 words; no invented facts | Theme dealing and stock photo library: an existing DESIGN.md locks the system, which Hallmark itself respects |
| **Jakub's skills** (interface, layout, typography, accessibility) | group with space, not lines; one primary action per view; logical properties; 320px and 200% zoom checks; tabular numbers on data; unitless line-heights | none |
| **Impeccable** | "Read" mode; PRODUCT.md; ban on mono as costume; ban on section numbers (01/02/03); themed browser surfaces (scrollbar, caret, selection) | Its CLI launcher (downloads a binary); "bolder" and "overdrive" passes (wrong mode) |
| **diagram-design** | orthogonal connectors, fanned attach points, accessible SVG contract, sans labels, "deletion first" (removed the redundant "buffer N=3" note), geometry verified by tests | Geist and Instrument Serif fonts (this site has its own type system); horizontal-scroll wrapper (replaced by a tall layout) |
| **taste-skill** | headings carry a noun; one main action; one hard fact on the first screen | stock photos, hover lifts, hero entrance animations, shader and WebGL scenes: built for marketing sites and against this brief |
| React/Tailwind kits (shadcn, Radix, Magic UI, …) | — | Stack is Astro + plain CSS with no UI kit, and the site has no dialogs, menus or dashboards |
