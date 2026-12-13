# One Field Notes scrapbook page per year, with year tabs

## Context
Ticket 11 made /blog a scrapbook of every post, grouped by zodiac season. Once there is more than one
year of posts, one long page gets unwieldy, so each year gets its own page. A year can only ever hold
12 seasons, so no page grows without limit. Until a second year of posts exists, nothing visible
changes. Mockup (frame "C2 · Scrapbook, one year per page"): https://claude.ai/artifact/XoPHSHBuQPGcPw4ND4ckvi

## Acceptance criteria
- /blog shows the scrapbook for the year of the newest post. /blog/<year> exists for every year that
  has posts, including the newest (so /blog/2026 shows the same posts as /blog while 2026 is newest).
- Year tabs above the season strip, newest year first, appear only when posts span two or more years.
  The current year's tab is marked with aria-current="page".
- At the bottom, "turn the page" links: "← <older year>" and "<newer year> →" where those years have
  posts; the oldest year shows "this is where the garden began" (from ticket 11) instead of an older link.
- The season strip, "now" marker and empty current-season state appear only on the newest year's page.
- A post belongs to the year of its own date (Dec 22–31 posts sit at the top of their year as
  Capricorn season, as in ticket 11). Each year page's title is "Field Notes, <year>".
- No /blog/<year> route can clash with a post slug; the build fails with a clear message if one does.
- Tests cover splitting posts into years and the tab/turn-the-page visibility rules.

## Out of scope
- Search (ticket 12); it keeps searching every year from /blog.
- Bucket pages.

## Pointers
- src/components/FieldNotesPage.astro and the season helper (both from ticket 11)
- src/pages/blog/index.astro, src/pages/blog/[slug].astro (slug routes live alongside the new year route)
- scripts/check-posts.mjs (a good place for the slug/year clash check)

## Constraints
- No new dependencies. Reuse ticket 11's markup and styles; no visual changes to the season sections.
- Keep post URLs and RSS unchanged.
