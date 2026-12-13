# Midnight rose header, footer and a script "love, carly" sign-off

## Context
Builds on ticket 01's colours and toggle. The header gets a fine-line blossom ornament and an italic
wordmark. The handwritten "Xo, C" image is replaced by "love, carly" in Pinyon Script, matching the
sign-off on Instagram (@tend.the.garden.within).

## Acceptance criteria
- Header, centred, top to bottom:
  - A fine-line ornament: two short horizontal rules with an outline five-petal blossom between them
    (five small circles around a dot). Inline SVG, `stroke="currentColor"`, coloured --deco,
    aria-hidden.
  - The wordmark "The Garden Within" in Cormorant Garamond italic, about 42px, linking home.
  - The nav in Source Sans 3, uppercase, letter-spacing about .18em, 12–13px, --muted. The current
    page is --text with a thin --deco underline.
  - The theme toggle from ticket 01 stays at the top right.
- Footer: --footer-bg and --footer-text, the italic wordmark, Instagram and Contact links, copyright.
- The home page's about section and every Field Note end with "love, carly" in Pinyon Script
  (from @fontsource/pinyon-script), about 52px, --link colour. This replaces src/assets/home-signoff.png
  in both places.
- `site.instagram` in src/content/site.ts is https://instagram.com/tend.the.garden.within.
- Nav links stay at least 44px tall, and the header wraps cleanly at phone width (390px) without
  the toggle overlapping the wordmark.

## Out of scope
- Hero, arches and fireflies (ticket 03).
- Field note page layout: drop cap, pull-quotes, question card (ticket 04).

## Pointers
- src/layouts/Base.astro (header and footer)
- src/content/site.ts
- src/pages/index.astro and src/pages/blog/[slug].astro (both use home-signoff.png)
- src/assets/home-signoff.png (no longer used; can be deleted)

## Constraints
- @fontsource/pinyon-script is installed during setup. Add no other packages.
- Line drawings are inline SVG using `currentColor`, so they switch with the mode.
