# Home hero with an oval arch, a climbing flower sprig and fireflies

## Context
The hero carries the Midnight rose look: magic made from light and fine lines, not stickers or cute
shapes. Builds on ticket 01's colours and ticket 02's header.

## Acceptance criteria
- The hero photo sits in an oval arch: rounded top, softly rounded bottom (border-radius about
  `999px 999px 999px 999px / 270px 270px 24px 24px`), with a thin 1px --deco outline frame about 20px
  outside it (same shape, slightly larger).
- A fine-line flower sprig overlaps the lower-left edge of the arch: a curved stem, three small leaves
  and two outline five-petal blossoms. Inline SVG, `currentColor` in --deco, aria-hidden.
- Dark mode only: 4–6 tiny glowing dots ("fireflies") around the arch, colour #f7d9cf with a soft
  box-shadow glow. Hidden in light mode. If they animate, they stay still under
  `prefers-reduced-motion`.
- Photos (hero and post cards) get a soft rose tint in both modes (a soft-light overlay: dark
  #a85a7a at about .45, light #e8b4bc at about .5), plus a gentle vignette in dark mode.
- `.button` becomes a pill: fully rounded, --button-bg / --button-fg, Source Sans 3 uppercase,
  letter-spaced, at least 52px tall. A secondary variant has a 1px --rule outline and italic EB Garamond
  text (used for "Meet Carly" or similar).
- The hero headline is Cormorant Garamond italic, light weight.
- The hero still stacks cleanly at phone width (390px), with the sprig not covering text.

## Out of scope
- The Today in the garden band (tickets 06–08).
- The about and app sections (not ticketed yet).

## Pointers
- src/pages/index.astro (hero section)
- src/styles/global.css (`.arch`, `.photo`, `.button`)
- src/components/PostCard.astro (uses `.photo`)

## Constraints
- Decorative SVGs and fireflies are aria-hidden. No new dependencies.
