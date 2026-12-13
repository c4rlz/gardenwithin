# Tools, Work with me and Contact pages in the Midnight rose style

## Context
The last pages still in the old look. They reuse the shared pieces from tickets 01–05 (colours,
toggle, header, footer, oval arches with outline frames, flower sprig, pill buttons) so the whole site
matches.

## Acceptance criteria
- Every page head: title in Cormorant Garamond italic, light; lede in Cormorant italic, --muted;
  section labels in Source Sans 3 uppercase, letter-spaced, --link colour.
- Tools: the photo in an oval arch with outline frame; the template section on --surface, with its
  screenshot in a softly rounded frame (thin --deco border), the list of parts as a list with thin
  --rule dividers, and the CTA as a pill button.
- Work with me: the booking section on --surface, with the booking iframe in a rounded box with a thin
  --deco border. Booking links are pill buttons.
- Contact: the photo in an oval arch with outline frame. Form fields restyled: rounded inputs and
  textarea (about 20px radius, 1px --rule border, transparent background, --text colour, EB Garamond),
  labels in Source Sans 3 uppercase, a visible --link focus ring, and the Send button as a pill. The
  error message uses --link and stays announced (role="alert").
- Contact thanks page: centred, the fine-line sprig, a Cormorant italic heading, and a pill button back
  home.
- All four pages look right in light and dark mode and at phone width (390px). Form fields keep at
  least 44px tall and 4.5:1 text contrast in both modes.

## Out of scope
- New content or copy changes beyond styling.
- Changing the contact form's behaviour (Web3Forms, honeypot, redirect to the thanks page).

## Pointers
- src/pages/tools.astro, src/pages/work-with-me.astro
- src/pages/contact/index.astro, src/pages/contact/thanks.astro
- src/content/site.ts (page copy)
- src/styles/global.css

## Constraints
- Keep the Web3Forms form fields, hidden honeypot and access key exactly as they are.
- The booking iframe is a third-party page whose colours can't be changed; just frame it.
- No new dependencies.
