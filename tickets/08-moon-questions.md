# Questions to sit with, chosen by moon phase and sign and edited in Pages CMS

## Context
"Today in the garden" (tickets 06–07) ends with a question to sit with. Carly writes and edits the
questions in Pages CMS. Each question can be tied to a moon phase, a moon sign, both, or neither, and
the site picks one for the reader's date.

## Acceptance criteria
- Questions are stored in one data file (e.g. src/content/questions.yml) as a list of entries with:
  `question` (text, required), `phase` ("Any" or one of the 8 phases) and `sign` ("Any" or one of the
  12 signs). Phases: New moon, Waxing crescent, First quarter, Waxing gibbous, Full moon,
  Waning gibbous, Last quarter, Waning crescent. Signs: Aries to Pisces.
- .pages.yml gets a "Questions" entry next to Field Notes, so Carly can add, edit and remove questions
  with select fields for phase and sign.
- How the question for a date is chosen:
  1. Questions matching both today's moon phase and moon sign.
  2. Otherwise, questions matching only the phase together with questions matching only the sign
     (one pool).
  3. Otherwise, "Any" questions.
  Within the chosen pool, rotate by date so consecutive days don't repeat when the pool has more than
  one question.
- The questions are embedded in the home page at build time, and the browser picks today's question
  with the same moon data as ticket 06. The question shows under the cards: label "A question to sit
  with" and the question in Cormorant Garamond italic, about 40px, --link colour.
- The selection is a pure function in src/lib with tests covering each of the three tiers and the
  rotation.
- The file starts with this starter set, written for Carly to edit:

  | Phase | Sign | Question |
  |---|---|---|
  | New moon | Any | What wants to begin in you, quietly, before anyone else can see it? |
  | Waxing crescent | Any | What small, hopeful step could you take this week? |
  | First quarter | Any | Where are you meeting resistance, and what is it asking of you? |
  | Waxing gibbous | Any | What needs a little more tending before it's ready? |
  | Full moon | Any | What has come into the light for you this month? |
  | Waning gibbous | Any | What have you learned lately that you're grateful for? |
  | Last quarter | Any | What are you ready to set down? |
  | Waning crescent | Any | What are you ready to let rest? |
  | Any | Aries | Where is your courage asking to be used? |
  | Any | Taurus | What would help your body feel safe and well fed today? |
  | Any | Gemini | What conversation have you been meaning to have? |
  | Any | Cancer | Who, or what, feels like home right now? |
  | Any | Leo | Where could you let yourself be seen a little more? |
  | Any | Virgo | What small ritual keeps you steady? |
  | Any | Libra | Where are you longing for more balance? |
  | Any | Scorpio | What truth are you ready to look at, gently? |
  | Any | Sagittarius | What is calling you a little further from the familiar? |
  | Any | Capricorn | What are you slowly, patiently building? |
  | Any | Aquarius | What part of you doesn't fit the mould, and what if that's the gift? |
  | Any | Pisces | What are your dreams trying to tell you? |

## Out of scope
- Questions on Field Note pages (those come from each post's `question` field, ticket 04).

## Pointers
- .pages.yml (see how the Field Notes collection is set up)
- The band, sky table and browser lookup from tickets 06–07 (src/pages/index.astro and src/lib)
- src/content.config.ts (if the questions are loaded as an Astro content collection)

## Constraints
- No new dependencies.
- Check the .pages.yml shape against the Pages CMS docs for a single-file list with object fields.
