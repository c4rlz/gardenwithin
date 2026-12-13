# Handwritten line under each Field Notes season, edited in Pages CMS

## Context
Ticket 11 made /blog a scrapbook grouped by zodiac season. Carly wants a short handwritten-style line
under each season's name that sums up what that season held for her, e.g. "release, balance, and a
brand new chapter" under Libra season 2026. Each year's Libra is different, so a line belongs to one
season in one year. She edits them in Pages CMS, the same way as the home page questions
(src/content/questions.json). Mockup (frame "C2 · Scrapbook, one year per page"):
https://claude.ai/artifact/XoPHSHBuQPGcPw4ND4ckvi

## Acceptance criteria
- A new Pages CMS entry "Season lines" in .pages.yml: a list file at src/content/season-lines.json
  (format json, list: true) with fields:
  - `year` (number, required), description "The year the season's notes were written in."
  - `season` (select, required): Capricorn, Aquarius, Pisces, Aries, Taurus, Gemini, Cancer, Leo,
    Virgo, Libra, Scorpio, Sagittarius.
  - `line` (string, required), description "A few words in your own hand, shown under the season's
    name. Short is best: about 60 characters fits on two lines."
- src/content/season-lines.json starts as an empty list (`[]`).
- A schema in src/lib (like question-schema.ts) validates the file: trimmed non-empty line, season
  from the list, whole-number year. The season list is defined once in code and noted
  "Keep in step with the Season select in .pages.yml".
- The build stops with a clear message, like the existing post checks, when two entries share a year
  and season, or a line is longer than 80 characters.
- On /blog, a season section with a matching line shows it under the date range and note count, in
  Pinyon Script, --link colour. Sections without a line show nothing extra and keep their spacing.
  The current season's empty state shows its line too, if one is set.
- Tests cover the schema (valid, empty line, unknown season), the duplicate check, and looking up a
  line by year and season.

## Out of scope
- Writing the lines themselves; Carly adds them in Pages CMS.
- Search (ticket 12) and year pages (ticket 13). Ticket 13's per-year pages pick these lines up by year
  without extra work.

## Pointers
- .pages.yml (the `questions` entry is the pattern to copy)
- src/content/questions.json, src/lib/question-schema.ts, tests/questions.test.ts
- scripts/check-posts.mjs and scripts/lib/checks.mjs (where the build-stopping checks live)
- FieldNotesPage.astro season sections and the season helper (created in ticket 11)

## Constraints
- No new dependencies. Use astro/zod as question-schema.ts does.
- Season names must match the names ticket 11's helper uses exactly.
