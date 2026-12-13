# Field note page with a drop cap, arched cover and a shareable question

## Context
Every Field Note can end with a question for the reader's own garden, like the Instagram captions.
Readers can share the question, mainly to Instagram. Builds on tickets 01–03 (colours, header,
sign-off, arch and button styles).

## Acceptance criteria
- The first paragraph of the post body opens with a drop cap: the first letter in Cormorant Garamond
  italic, light, about 104px, --link colour, floated left over about three lines.
- The cover photo sits in the same oval arch with outline frame as the home hero (ticket 03's styles).
- Blockquotes become centred pull-quotes: Cormorant Garamond italic, light, about 36px, --link colour,
  no border.
- A moon-phase ornament sits under the post title: five small circles from empty to full, --deco,
  aria-hidden.
- New optional frontmatter field `question` (string). It's added to src/content.config.ts and to
  .pages.yml with the label "A question to sit with".
- When `question` is set, the post ends (after the sign-off) with an arched card: an outline flower
  sprig, the label "A question to sit with", the question in Cormorant Garamond italic, and a pill
  button "Share this question".
  - On devices with the Web Share API (most phones), the button opens the share sheet with the
    question as text and the post's URL.
  - Otherwise it copies "<question> <post URL>" to the clipboard and shows "Copied" next to the button
    for a few seconds (announced to screen readers).
  - There's no text box and nothing is saved or sent anywhere.
- Posts without a question render as before, with no card.
- Tests cover the schema accepting posts with and without `question`.

## Out of scope
- Buckets (ticket 05).
- A "Plant it in the app" button. It stays out until the app launches.

## Pointers
- src/pages/blog/[slug].astro
- src/content.config.ts
- .pages.yml
- scripts/check-posts.mjs (its checks must keep passing)

## Constraints
- No new dependencies. The share script is small and inline or a local module.
