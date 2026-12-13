# Field Notes index and 404 page in the Midnight rose style

## Context
Tickets 01–05 restyled the shared pieces (colours, toggle, header, footer, arches, pill buttons, bucket
labels, arched post cards) and the home and post pages. This ticket brings the Field Notes index
pages and the 404 page into the same look, so the whole site feels like one moonlit garden.

## Acceptance criteria
- Field Notes index (/blog and its numbered pages):
  - Centred page head: the small three-icon ornament (outline blossom, sprig, crescent moon, --deco,
    aria-hidden), the title "Field notes" in Cormorant Garamond italic, light, and the intro text from
    site.ts in --muted.
  - Posts in a grid of the arched post cards from ticket 05 (photo, bucket label and date, title,
    description), with roomy gaps.
  - Pagination as pill links (outline variant from ticket 03), with the current page marked.
- 404 page: keeps "This path is overgrown." in Cormorant Garamond italic, adds the fine-line flower
  sprig (from ticket 03) above it, a short --muted line, and pill buttons back to Home and Field Notes.
- Both pages look right in light and dark mode and at phone width (390px).

## Out of scope
- Filtering by bucket (not ticketed yet).
- Tools, Work with me and Contact (ticket 10).

## Pointers
- src/pages/blog/index.astro, src/pages/blog/page/ (numbered pages)
- src/components/FieldNotesPage.astro, src/components/PostGrid.astro, src/components/PostCard.astro
- src/pages/404.astro
- src/content/site.ts (page copy)

## Constraints
- Reuse the styles and SVGs from tickets 01–05 rather than adding new ones. No new dependencies.
- Keep the existing pagination behaviour (12 posts per page) and RSS.
