# Find your priorities: the quiz that opens the app

## Context
A short quiz on gardenwithin.ca helps a woman find what she wants more of. Its result opens the Garden Within
app with her garden set up. This is how new people find the app. The app's design doc is
`docs/superpowers/specs/2026-12-17-onboarding-design.md` in the garden-within-app repo.

## Acceptance criteria
- A new page, linked from Tools, runs the quiz: what she wants more of (up to 3), what gets in the way for
  each, and how much she wants to write each day.
- The questions come from the app's quiz file. A copy is checked in at `src/content/app-quiz.json` (added by
  hand before this ticket), and it's what the site builds from. A build-time fetch of the app's
  `/onboarding/quiz.json` may replace it, but only when the answer is valid quiz JSON. Today the app is behind a
  sign-in, so the fetch gets a sign-in page, which must count as a failure. The build never breaks either way.
- The Tools page links to the quiz, near the app's early access card.
- It opens with the intro from the quiz file's `intro` object (label, title, lines, tips, button), shown above
  the questions on the page.
- The result shows a short summary of her garden and a button that opens the app at
  `<app address>/start#v=<version>&want=<id>,<id>&gets=<want>:<get>,<want>:<get>&write=<taps|one|few>`, for
  example `/start#v=1&want=energy,create&gets=energy:startstop&write=one`. Wants with no "gets" answer are left
  out of `gets`. The app address lives in one place in `src/content/site.ts`, so it can move to
  `app.gardenwithin.ca` (app ticket 06) by changing one line.
- The website doesn't ask about her cycle. The app asks that step after the link opens, because period dates
  shouldn't travel in a link that stays in browser history.
- One switch in `src/content/site.ts` (for example `appOpen: false`) decides how the quiz ends. While it's off,
  because the app is still by invitation, the result card ends with the Tools page's existing "Join early
  access" sign-up instead of "Open my garden", reusing the same form, wording and Web3Forms subject. When it's
  on, the card shows "Open my garden" with the link. It starts off.
- Her answers stay in her browser. Nothing is sent or stored by the site, apart from an email she chooses to
  give for early access.
- It works without JavaScript as a readable worksheet. With JavaScript, it builds the link.
- Matches the "Midnight rose" design, light and dark. Tested at phone width.
- A test checks the link format against a sample of the app's file.

## Out of scope
- Accounts. The app handles everything after the link.

## Pointers
- `src/pages/tools.astro`, `src/content/site.ts` (`tools.app`, `tools.earlyAccess`), `src/content/questions.json`
  and `src/lib/question-schema.ts` (an existing shared-content pattern), `src/content/app-quiz.json` (added by
  hand before this ticket), and the existing early access form on the Tools page and `src/pages/tools/thanks.astro`.
- The app's quiz code shows what each answer means, but only for the summary wording: in the garden-within-app
  repo, `src/onboarding/quiz.ts`, `src/onboarding/setup.ts` and `src/onboarding/apply.ts` (`summaryOf`).

## Constraints
- Plain Astro and CSS, no new dependencies.
- Short, plain sentences. Carly will rewrite the wording in the app's quiz file.
- Depends on the app's tickets 02 and 04 being live. Both are merged in the app repo, and go live with its next
  deploy.
- The look follows Carly's approved mockup (the website board in https://claude.ai/artifact/V3axfYxEYfa1ihrAmzu5ZJ):
  a centred header with the blossom ornament, small spaced capitals for labels, rounded cards with a thin rose
  outline for choices (filled when picked), italic outlined pills for "what gets in the way", ornament dividers
  between steps, and "Your garden" in an outlined card with the sprig drawing and the uppercase pill button.
