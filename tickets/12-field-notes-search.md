# Search the Field Notes with Pagefind

## Context
Ticket 11 turned /blog into a scrapbook of zodiac seasons. Rotated polaroids are lovely to browse but
slow to scan when a reader wants a particular post ("the one about the layoff", "anything on the
moon"). This adds a search box to /blog, powered by Pagefind, which builds a static index of every post
at build time: no service, no account, and the index only loads when someone searches.
Mockup (frame "C2 · Searching “release”"): https://claude.ai/artifact/XoPHSHBuQPGcPw4ND4ckvi

## Acceptance criteria
- `npm run build` runs Pagefind over the built site after `astro build` and before the link check, and
  indexes only post pages (/blog/<slug>), the post's body text plus its title.
- Each post's zodiac season (from ticket 11's helper, e.g. "Libra season") and its bucket, when set,
  are searchable, so searching "Libra" returns every Libra-season post.
- /blog has one search field under the intro: rounded, placeholder "Search the garden…", a visually
  hidden label "Search the field notes", a clear (✕) button with aria-label "Clear search" once
  something is typed, inside `role="search"`.
- While the field has text, the year/season strip and scrapbook are hidden and replaced by results,
  newest first: heading "N notes found for “<query>”", a note "Searching every year", and for each post
  a round cover photo, "<Season> season · <date>", the title, and an excerpt with the matching words
  highlighted. Results are links to the post and are announced with aria-live="polite".
  Clearing the field brings the scrapbook back.
- No matches: "nothing growing under that name…" in Pinyon Script, "Try another word, or one of these:"
  and buttons for moon, grief, rejection and Libra that run that search.
- Without JavaScript the search field is not shown and the scrapbook works as before.
- Looks right in light and dark mode and at phone width (390px).

## Out of scope
- Year pages and tabs (ticket 13).
- Search on any page other than /blog, and search filters/facets in the UI.

## Pointers
- package.json (build script), scripts/check-links.mjs (must not flag /pagefind/ files)
- src/pages/blog/[slug].astro (mark the indexed region, e.g. data-pagefind-body, and add the season and
  bucket text), src/components/FieldNotesPage.astro (scrapbook from ticket 11)
- Season helper in src/lib, created in ticket 11.
- Pagefind's JS API is loaded from /pagefind/pagefind.js at runtime; render the results with the site's
  own markup and styles rather than Pagefind's default UI.

## Constraints
- Pagefind is installed by hand before this ticket (devDependency); don't add or change any other
  dependency.
- The index exists only after a build, so in `astro dev` the search shows the no-results state or a
  short "search works on the built site" note; it must not throw.
- Tests must not depend on a built index. Test any pure helpers (e.g. building the season/bucket text,
  the excerpt-highlighting markup) with vitest.
- Plain CSS with the existing tokens and fonts; no inline styles for theme colours.
