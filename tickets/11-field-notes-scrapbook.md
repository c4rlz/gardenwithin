# Field Notes index as a scrapbook of zodiac seasons

## Context
Today /blog is a grid of 12 identical post cards with numbered pages (/blog/page/2). Carly wants it
to feel more fun and personal: a scrapbook where each note is "pressed" into the zodiac season it was
written in, shown as a taped, slightly tilted polaroid. Her posts already speak in these seasons
("We are in Libra season…"). Mockups (frames "C2 · Scrapbook, one year per page" light and dark):
https://claude.ai/artifact/XoPHSHBuQPGcPw4ND4ckvi

This ticket replaces the grid and numbered pages on /blog. Search comes in ticket 12, separate year
pages in ticket 13. Bucket filtering (BucketFilter, /blog/bucket/<slug>) was added in "Filter Field
Notes by bucket" and must keep working.

## Acceptance criteria
- A pure helper gives each post its zodiac season from its date, using these fixed date ranges
  (inclusive), and is covered by tests including every boundary day:
  Capricorn Dec 22 – Jan 19 · Aquarius Jan 20 – Feb 18 · Pisces Feb 19 – Mar 20 · Aries Mar 21 – Apr 19 ·
  Taurus Apr 20 – May 20 · Gemini May 21 – Jun 20 · Cancer Jun 21 – Jul 22 · Leo Jul 23 – Aug 22 ·
  Virgo Aug 23 – Sep 21 · Libra Sep 22 – Oct 22 · Scorpio Oct 23 – Nov 21 · Sagittarius Nov 22 – Dec 21.
  A post belongs to the year of its own date: Dec 22–31 posts form a "Capricorn season" group at the
  top of that year, Jan 1–19 posts a "Capricorn season" group at the bottom of the year.
- /blog shows every published post, newest first, grouped into season sections. Each section has the
  season name ("Libra season") in Cormorant Garamond italic, its date range and a note count
  ("9 notes" / "1 note"), with the label column beside the photos on wide screens and stacked above
  them at phone width (390px).
- Each post shows as a polaroid: square cover photo on a light paper card, the date in Pinyon Script,
  the title in Cormorant Garamond, a strip of translucent tape at the top, and a small alternating
  tilt that straightens on hover. The whole polaroid links to the post. Tilt and hover motion are
  turned off under prefers-reduced-motion. The paper card stays light in dark mode (photos on dark paper).
- A season with more than 6 posts shows the first 6, then a "Show N more pressed in <Season>" control
  that reveals the rest and works without JavaScript (for example `<details>`/`<summary>`).
- A run of consecutive seasons with no posts collapses into one quiet line, e.g.
  "Virgo & Leo seasons — resting, nothing pressed". Nothing is shown for seasons before the first post.
- A strip of all 12 seasons for the year (calendar order, Capricorn first) sits above the sections:
  seasons with notes are filled and link to their section (`#libra`), show a dot per note (max 6) and a
  count; the current season is outlined and marked "now"; empty seasons are dashed. It wraps to 6 then
  4 per row on smaller screens.
- If the current season has no posts yet, its section appears at the top with "nothing pressed here
  yet…" and a "Follow on Instagram" button linking to site.instagram.
- The end of the oldest year shows "this is where the garden began" with the month and year of the
  first post.
- /blog/page/2 (and any /blog/page/<n>) redirects permanently to /blog in public/_redirects, and the
  numbered-page route is removed. `npm run build` (including scripts/check-links.mjs) passes.
- Looks right in light and dark mode using the existing colour tokens.

## Out of scope
- Search (ticket 12).
- Separate pages per year and year tabs (ticket 13). With only 2026 posts, this ticket shows no year
  navigation.
- Changing the bucket pages (/blog/bucket/<slug>); they keep their current grid.
- The handwritten line under each season name (ticket 14). Leave room for it under the count.

## Pointers
- src/components/FieldNotesPage.astro, src/pages/blog/index.astro, src/pages/blog/page/[page].astro
- src/lib/posts.ts (getPosts, getPostPage, PAGE_SIZE, blogPageUrl, cardImage, formatDate)
- src/components/PostCard.astro (photo pipeline, blurred placeholder, view-transition name),
  src/components/BucketFilter.astro, src/lib/buckets.ts
- src/lib/sky.ts has SIGNS, but this ticket uses the fixed date ranges above, not astronomy-engine.
- src/content/site.ts (instagram link, intro copy), public/_redirects, scripts/check-links.mjs
- tests/ (vitest); put the season helper in a new src/lib file with no astro: imports so it can be tested.

## Constraints
- No new dependencies. Plain CSS with the existing tokens (--bg, --surface, --text, --muted, --label,
  --link, --deco, --rule) and fonts (--font-display, --font-serif, --font-sans, --font-script).
- Keep the bucket filter row on /blog, the RSS feed and post URLs unchanged.
- Dates are stored as UTC midnight; read the calendar day in UTC, as formatDate does.
- Touch targets at least 44px; real links and buttons; decorative SVG aria-hidden.
- Export the list of season names from the helper so ticket 14 can reuse it.
