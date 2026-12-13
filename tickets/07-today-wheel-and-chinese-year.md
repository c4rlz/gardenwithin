# Wheel of the year and Chinese year cards in "Today in the garden"

## Context
Completes the four cards in the band from ticket 06, using the same build-time sky table and browser
lookup.

## Acceptance criteria
- Card "The wheel of the year": the two festivals we're between and the days until the next one, e.g.
  "Between Samhain and Yule. Yule is 9 days away." (or "Yule is tomorrow" / "Today is Yule").
  - Dates come from `turningPointsBetween` in src/lib/sky.ts, so they match the app. Cross-quarter
    days are astronomical, not fixed calendar dates.
  - Names: Spring equinox → Ostara, Summer solstice → Litha, Autumn equinox → Mabon,
    Winter solstice → Yule; Imbolc, Beltane, Lughnasadh and Samhain keep their names.
- Card "The Chinese year": element and animal, e.g. "Year of the Fire Horse", and the next Lunar New
  Year with the year it begins, e.g. "Until Feb 6, 2027, when the Fire Goat begins."
  - Lunar New Year dates come from a small table in src/lib covering 2026–2035, with the element and
    animal for each year.
- Both cards match the arched card style from ticket 06.
- Tests pin 2026-12-12: between Samhain and Yule, with Yule in 9 days; Year of the Fire Horse until
  2027-02-06, then the Fire Goat. They also check a date just after Lunar New Year 2027.

## Out of scope
- Anything outside the band.

## Pointers
- src/lib/sky.ts
- The band and sky table built in ticket 06 (src/pages/index.astro and its src/lib module)

## Constraints
- No new dependencies.
- Double-check the Lunar New Year table against a reliable calendar; Carly will review it in the PR.
