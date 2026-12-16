---
name: Ibrahim Haroon — Motion-led Portfolio
description: Sparse typography, autonomous procedural motion, and real work.
colors:
  paper: "#e9e8e2"
  ink: "#151515"
  muted: "#5d5d57"
  accent: "#f36b40"
  line: "#cecdc6"
  white: "white"
  filter-hover: "#d8d7cf"
  headline-stop: "#bd4523"
typography:
  display:
    fontFamily: "Bricolage, Arial, sans-serif"
    fontSize: "clamp(4rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.035em"
  intro-name:
    fontFamily: "Bricolage, Arial, sans-serif"
    fontSize: "clamp(3.4rem, 9vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 4vw, 4rem)"
    fontWeight: 650
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage, Arial, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "1rem"
  about:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "1.3rem"
    lineHeight: 1.6
  label:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "0.875rem"
rounded:
  project-art: "12px"
  pill: "100px"
  circle: "50%"
spacing:
  gutter: "clamp(1.25rem, 4.7vw, 5rem)"
  inline-gap: "1rem"
  content-gap: "2rem"
components:
  filter:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.65rem 1rem"
  filter-hover:
    backgroundColor: "{colors.filter-hover}"
  filter-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  navigation:
    textColor: "{colors.paper}"
    typography: "{typography.label}"
  project-art:
    rounded: "{rounded.project-art}"
  text-link:
    padding: "0.7rem 0"
  contact-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.circle}"
    width: "80px"
    height: "80px"
  print-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.1rem"
---

# Design System: Ibrahim Haroon — Motion-led Portfolio

## Overview

**Creative North Star: "Motion-led Typographic Portfolio"**

The motion-led typographic portfolio opens on ink black, with an oversized, staggered uppercase name and a continuously flowing fabric of points. Orange supplies a brief opening title field, identity punctuation, progress, and the final contact field. Off-white makes the real work and profile easy to read.

The character is bold, spare, and procedural: typography and motion carry the expression while copy stays short and factual. Movement begins automatically and responds to ordinary scrolling and pointer movement; visitors do not need to manipulate a decorative object. Native scrolling, pointer visibility, project links, and a readable still state remain part of the design.

**Key Characteristics:**

- Ink-black opening and off-white reading surfaces.
- Heavy uppercase identity with staggered placement.
- Orange opening wipe, punctuation, progress, and contact.
- Autonomous dot fabric, native-pointer trail, and scroll-linked graphics.
- Sparse factual copy and flat content containers.

## Colors

The global palette is ink, warm off-white, and orange; the frontmatter is the normative extracted token set. Project-cover colors stay local to their artwork. There is no implemented global tonal ramp.

### Primary

- **Signal Orange** (`accent`): opening title field, identity stop, page progress, selection, keyboard focus, and contact field.
- **Burnt Orange Stop** (`headline-stop`): punctuation beside section headings on paper.

### Neutral

- **Ink Black** (`ink`): opening background, body text on light sections, selected filters, and circular contact action.
- **Warm Paper** (`paper`): work/about backgrounds and reversed text on ink.
- **Muted Graphite** (`muted`): project descriptions, labels, and resume supporting text.
- **Paper Hairline** (`line`): work-toolbar and about separators.
- **White** (`white`): project action and print-button text, plus the resume sheet.
- **Paper Feedback** (`filter-hover`): inactive-filter hover fill.

**The Orange Field Rule.** Orange frames the opening and contact moments, marks identity punctuation and progress, and provides focus on neutral fields. It is not a general status palette.

The opening also uses subdued gray labels and four canvas tones; these are local rendering values, not a new semantic scale. Gold jewelry, green study sheets, and blue-gray quiz covers identify the three actual projects. The resume retains its own local pale divider (`#d9d5e3`). Do not infer a global lavender role from that divider.

## Typography

**Display Font:** Self-hosted Bricolage Grotesque, registered as `Bricolage`, with Arial and sans-serif fallbacks. The bundled variable face supports weights 200–800.

**Body Font:** Arial, Helvetica, sans-serif. Consolas, monospace is confined to the quiz-cover code illustration.

Heavy Bricolage makes the identity graphic; lower-weight section titles and ordinary sans-serif copy keep the rest direct. There is no visible serif hero inflection in the current markup.

### Hierarchy

- **Display:** `display`, for the two uppercase name lines. The surname is offset 17% on desktop, 12% below 1000px, and 7% below 700px. Narrow-screen type becomes `clamp(3.6rem,12.7vw,5.5rem)` with .98 line height.
- **Intro name:** `intro-name`, inside the temporary orange opening overlay. It has a local staggered indent and a narrow-screen size of `clamp(2.8rem,12vw,4.5rem)`.
- **Headline:** `headline`, for section titles. Contact enlarges it to `clamp(3.5rem,6vw,6rem)`; below 700px ordinary section titles are 2.5rem and contact is 3.2rem.
- **Title:** `title`, for project names below artwork.
- **Body:** `body` is the page base. Project descriptions use .9rem / 1.55; the opening descriptor uses .9rem / 1.6. About uses `about`, limited to 30rem, and becomes 1.1rem on narrow screens.
- **Label:** `label`, for filters and navigation. Metadata ranges from .8rem to .85rem.

The uppercase treatment belongs to the opening name. Navigation, filters, descriptions, and section headings remain natural case.

## Layout

The shared centered wrapper is at most 1600px wide, using the fluid `gutter`. Large sections and unboxed text establish space; avoid adding nested surfaces. The header is 110px tall and horizontal, becoming 86px below 700px.

The home surface owns the staggered name, full-width procedural canvas, bottom descriptor rule, and orange title reveal. The specific composition is recorded in `.impeccable/surfaces/home.md`; it is not a mandatory layout for future pages. The hero uses viewport height minus the header with 690px / 880px minimum/maximum bounds. Below 1000px its minimum becomes 650px; below 700px it uses 610px / 800px bounds with 65px top padding.

Work uses a 1.12fr / 1fr grid with a full-width featured project and 3.5rem / 2rem gaps. Artwork is at least 440px high, or 490px for the featured item. At 1000px all artwork contracts to 380px; below 700px it becomes 360px, with a single-column grid and 2.8rem gaps. Work section padding contracts from 6rem to 4rem. About uses two equal columns, a 4rem gap, and a fine top rule, becoming single-column with a 2rem gap and 4rem padding.

Breakpoints are max-width 1000px, 700px, and 360px. Below 700px the contact nav item and hero note hide, the filter count hides. Filters occupy the toolbar width with .25rem gaps and .6rem / .5rem padding; below 360px they use .8rem type and .6rem / .4rem padding. Touch layouts expose project action pills without hover.

The resume is a quieter page: a 900px navigation row and an 836px white sheet on paper, padded with `clamp(1.5rem,6vw,4.5rem)`, with 12px corners. Print uses A4 with 16mm margins, removes navigation and explanatory controls, squares the sheet, and converts title/body sizes to print units. The home print stylesheet removes decorative animation surfaces and stacks projects without breaking individual entries.

## Elevation & Depth

The interface is flat. The dot fabric creates apparent depth through wave position, size, and gray/orange tone, rather than a raised UI surface. The resume is a white sheet without a shadow. Only the study-cover illustration uses an overlap shadow (`10px 15px 35px #2d664221`).

**The Flat Content Rule.** Use tone, spacing, and fine rules to separate content. Keep the existing study-sheet shadow confined to that illustration.

## Shapes

Project artwork and the resume sheet use soft 12px corners. Filter and print controls are 100px pills; the contact icon action and pointer-trail dots are circles. Fine rules separate header-adjacent information, filters, about, and footer details. The study-cover sheets have local 8px corners. The typography, point fabric, and project-cover geometry supply expression without ornaments around every container.

## Components

### Automatic motion

The owner explicitly requests always-on motion and no motion button. All opening, wave, mouse, and scroll animation starts automatically. There is no saved pause state or activation control. Background rendering is suspended only for an offscreen hero or hidden browser page.

### Filters

Natural-case transparent pills, paper-gray hover, and ink/paper selected state. Use the named filter group and `aria-pressed`. Filtering preserves positions through a 350ms continuity animation when motion is enabled and updates the live count. The controls and filtering remain ordinary semantic buttons; no new form system exists.

### Navigation and text links

Navigation is quiet text with a directional 1px underline on hover. Text links use a horizontal line that expands from 40px to 60px; on mobile its resting width is 25px. Links inherit the surrounding text color. Do not invent a mobile menu drawer: the existing navigation simply tightens.

### Project artwork and metadata

Artwork is a working link, with a local project palette and a contextual action pill. Metadata and concise descriptions sit below the artwork, unboxed. The action pill is visible on hover and keyboard focus; narrow/touch layouts show it at rest. The covers are graphic representations, not website screenshots. Scroll progress rotates the jewelry rings, study sheets, and quiz question mark through the existing `--travel` value.

### Contact action

An ink circular email link on orange, with a paper-colored inline envelope. Hover rotates the icon −12 degrees. It contracts from 80px to 58px below 700px. The real address remains a separate wrapping underlined link. Footer focus uses ink for contrast on orange.

### Print action and resume sheet

A solid ink pill with white text invokes browser print. The resume repeats the same family and factual content in a restrained sheet layout. No download is claimed: the visible action is “Print / Save PDF.”

### Name, opening title, fabric, and pointer trail

The name lockup is the persistent identity. A temporary orange overlay repeats it, with 550ms staggered line entrances and a 650ms rule, followed at 700ms by a 650ms upward clip wipe: about 1.35s total. It uses `pointer-events:none`, is hidden without the enhancement, shows no fake progress, and disappears after its short sequence. A brief name entrance follows the wipe.

A procedural 2D canvas field moves automatically behind the title: 140 × 25 points on wide screens, 84 × 16 on narrow screens, and device-pixel ratio capped at 1.5. Pointer proximity deforms the points. Eight diminishing trail dots follow fine hover pointers using difference blending while the native cursor stays visible. Touch hides the trail. The scroll-progress line tracks page position, and the two name lines counter-slide by up to .12 times a viewport height. There is no scroll hijack or manual decorative control.

The canvas and trail share one requestAnimationFrame loop. Canvas drawing suspends when the hero is outside the observer margin, and the loop stops for a hidden document; a pointer trail may keep the shared loop active outside the hero. The sidecar supplies a standalone static name specimen; canvas/trail behavior remains in `script.js`, not duplicated into a preview widget.

Global focus is a 2px orange outline with 6px offset. There are no implemented inputs, error fields, dialogs, notifications, or additional button variants to infer.

## Do's and Don'ts

### Do:

- Do use the implemented ink, paper, orange, and muted roles consistently.
- Do keep motion automatic, while preserving native scrolling and the native pointer.
- Do keep project links visible to keyboard and touch visitors.
- Do start motion automatically without a button or stored pause state, as explicitly requested.
- Do keep copy concise and limited to confirmed facts.

### Don't:

- Don't restore the discarded lavender hero, glossy purple knot, lime controls, Remix action, or serif hero slogan.
- Don't require clicking or dragging to reveal the signature motion.
- Don't add fake loading percentages, scroll hijacking, or generic card elevation.
- Don't add degree, university, fabricated credentials, skill ratings, placeholder projects, or fake social links.
- Don't treat the project covers as screenshots or promote their local colors into global tokens.

### Current content refinements
The hero footer strip is removed entirely. Filters are All work, Commissions, and Personal. Personal includes the former Creative work. Seven projects use the existing grid: three commissions and four personal projects. New cover palettes are local to project artwork.

### Research and project proof
A flat two-column Research section inherits the off-white reading surface, with a question-led paper title, full subtitle, author line, year and direct SSRN link. It stacks below 700px. Research also appears in the header. Frolympics is a full-width project cover with a local amber field and a plainly labeled 6.3k page-view metric. AS Level Prep Dashboard displays a plainly labeled 131 regular users metric on its lower-left cover area, balanced against the tilted study sheets on the right. Metric tooltips retain the exact count and reporting period. The native project grid and existing filters are preserved.

### Mobile experience (`<= 700px`)
Below 700px, the top header simplifies to the `ih.` wordmark and a tactile `Say hello` pill, while `Work`, `Research`, `About`, and `Resume` move into a fixed thumb-friendly bottom bar (`.mobile-bar`) with safe-area padding and active-section highlighting. A minimal `Selected work ↓` cue sits at the base of the hero, `.work-toolbar` sticks cleanly at the top with a 3-column segmented filter grid, touching the hero canvas triggers wave ripples without showing the desktop pointer trail, and project cards animate via `.is-inview` as they enter the viewport. On `resume.html`, the top navigation sticks cleanly, touch targets are >=44px, and the white sheet keeps inset margins with subtle entry dividers.
