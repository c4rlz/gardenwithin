# Tools page as a shelf: app early access, the Notion template, and room for more

## Context
/tools looks thin: a hero with a peacock photo, one band for the Notion template and a short
"More is growing" note. Carly wants it to do three jobs:
1. Get people to find the Garden Within app and sign up for early access.
2. Sell the Notion template later (it's free for now).
3. Grow into a shelf of reflection sheets over time.

She picked direction B ("One shelf") from the mockup:
https://claude.ai/artifact/PryJj5rE4d22h3PtmEgjD8

Approaches considered:
- **A · The app leads:** a top-to-bottom story (why, app, template, what's next). Tells the story
  well, but gets longer with every new tool.
- **B · One shelf (chosen):** a short intro, the app as one featured card, every other tool as a
  matching card below. Adding a sheet is one more card, and selling the template is a price on its
  card.

## Acceptance criteria
- **Intro:** centred eyebrow "Tools", the h1 "Tools for tending your inner landscape" and one short
  paragraph. The peacock photo and the "Why I made it" heading are removed.
- **Featured app card:** a full-width plum card (gradient, light text in both themes), as in the
  mockup.
  - Left side: chip "New · Early access", h2 "The Garden Within app", the lede "Your daily practice,
    in your pocket." and one short paragraph.
  - Right side: an upright phone showing a Today screen, drawn in HTML and CSS in the app's own
    colours and fonts (Fraunces, Nunito). It's an Astro component, so a real screenshot or a
    "Try the sample garden" link can replace it later. It's decorative: one aria-label describes it.
  - On phones the phone sits below the copy.
- **Early access sign-up:** an email field and a "Join early access" button in one row (stacking on
  phones), with the line "A small circle first. I'll email you when there's a spot."
  - It posts to Web3Forms with the same access key as /contact and the subject
    "Early access: Garden Within app".
  - It uses the contact form's fetch-and-show-a-message pattern. On success it shows a thank-you
    line in place of the form. On failure it shows an error that says what to try.
  - It includes the same spam protection as /contact (honeypot or whatever /contact uses).
- **The shelf:** a heading row (eyebrow "The shelf", h2 "Sheets and templates", and the line "New
  tools get planted here as they're ready.") above a grid of cards: three columns on desktop, one on
  phones.
  - Every card has the same shape: art on top, then eyebrow (kind), h3, a one-line description, and
    a footer row.
  - **Ready cards** (the Notion template): a cover image, a price label ("Free for now") and a
    button ("Get the template") linking to the Notion page.
  - **Seedling cards:** a dashed border, a line-drawn icon in place of art, and a "Seedling" chip.
    No button.
  - **At launch the shelf holds two items:** the Notion template, and one seedling card titled "More
    is growing" with the line "Moon, cycle and seasonal sheets, planted here as they're ready." No
    invented sheet names.
  - The grid uses as many columns as there are items, up to three, so two items fill the row with
    no empty column.
- **One list in site.ts:** the shelf items are a list in `site.tools.shelf` in
  `src/content/site.ts`. Each item has kind, title, description, status (`ready` | `seedling`),
  and, for ready items, image, price label, button label and href. Adding a sheet or changing the
  template's price is a one-entry edit with no markup changes.
- **Sign-off:** the page ends with "love, carly" in Pinyon Script before the footer, as on posts.
- **Themes:** the page works in light and dark mode. Body text stays within the site measure, and
  nothing scrolls sideways at 390px.
- **Tests:** they cover rendering a ready card versus a seedling card from the list, and the
  sign-up form's fields and subject.

## Out of scope
- Selling the template (checkout, a payment provider). Later, only the template's price, button
  and href change.
- A live preview of the app. The app sits behind Cloudflare Access, and another person is working
  in that repo.
- Site-wide fixes from the Dec 2026 UX audit (line length, footer stripe, nav wrap).
- A mailing-list tool. Sign-ups arrive by email through Web3Forms for now.

## Calls made in the design (Carly can overrule)
- The sign-up asks for email only (no name), to keep it one step.
- The phone preview is HTML, not a screenshot, so it stays sharp and needs no upkeep.
- The template stays free, labelled "Free for now".
- There's one honest "More is growing" seedling, not made-up sheet names. Carly adds real sheets to
  the list when they're planned.

## Pointers
- src/pages/tools.astro (rewrite), src/content/site.ts (`tools` block)
- src/pages/contact/index.astro (Web3Forms form and fetch pattern)
- src/assets/garden-within-template.png (template cover)
- The mockup's B section has the exact layout, spacing and phone markup
- The app's colours and fonts: ~/Documents/projects/garden-within-app/src/theme.css (read only)
