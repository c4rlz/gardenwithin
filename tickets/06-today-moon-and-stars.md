# "Today in the garden" band with the moon and the astrological year

## Context
The home page shows where we are in the turning of the year. The sky maths is done at build time with
src/lib/sky.ts (copied from the Garden Within app during setup, so the site and app agree) and
astronomy-engine. The build saves a small table covering the next two years. In the browser, a small
script looks up the reader's date in that table, so the band is always current without daily deploys
and without shipping astronomy code to the browser.

## Acceptance criteria
- At build time, a function in src/lib builds a sky table from the build date through two years ahead,
  in America/Vancouver time, and it's embedded in the home page as JSON. Keep it small (aim for under
  20 KB gzipped): per day only the moon phase and moon sign; everything else as dated event lists
  (full and new moons, sun sign changes).
- A band on the home page after the hero, on --surface with --rule lines above and below: a moon-phase
  ornament (five small circles from empty to full, --deco), the heading "Today in the garden"
  (Cormorant Garamond italic), and the line "Where we are in the turning of the year."
- Card "The moon": phase and sign, e.g. "Waxing crescent in Aquarius", and the next full or new moon,
  whichever comes first, e.g. "Full moon on Dec 23."
- Card "The astrological year": "<Sign> season" for the sun's sign, and when the next sign begins,
  e.g. "Capricorn season begins Dec 21."
- Cards are arched outlines (border-radius about `999px 999px 999px 999px / 150px 150px 16px 16px`,
  1px --deco border), centred text, each with a small fine-line icon, a Source Sans 3 uppercase label,
  a Cormorant italic title and a short EB Garamond line.
- The band starts hidden. The browser script fills it in from the table using the reader's local date
  and then shows it. If today isn't in the table, or JavaScript is off, it stays hidden.
- Tests pin 2026-12-12: waxing crescent in Aquarius; Sagittarius season, with Capricorn beginning
  2026-12-21. They also cover the lookup returning nothing for a date past the end of the table.

## Out of scope
- Wheel of the year and Chinese year cards (ticket 07).
- The question to sit with (ticket 08).

## Pointers
- src/lib/sky.ts (added during setup; exports `skyFor`, `moonPhaseOn`, `newMoonsBetween`,
  `turningPointsBetween`, `SIGNS`)
- src/pages/index.astro
- src/content/site.ts (band wording)

## Constraints
- astronomy-engine (installed during setup) is used only at build time, never shipped to the browser.
- No other new dependencies.
