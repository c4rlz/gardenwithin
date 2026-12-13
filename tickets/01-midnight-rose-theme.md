# Midnight rose colours with a light and dark mode the reader chooses

## Context
The site is moving from the cream and sage Squarespace palette to "Midnight rose": a moonlit,
feminine, slightly witchy look with a light and a dark mode. The reader chooses the mode; it never
switches on its own. This ticket swaps the colours and adds the toggle. Later tickets change shapes
and ornaments (02 header and sign-off, 03 hero, 04 field note page).

## Acceptance criteria
- global.css defines the colour variables twice: light mode on `:root`, dark mode under
  `:root[data-theme="dark"]`, with these values:

  | Variable | Dark | Light |
  |---|---|---|
  | --bg | #251a25 | #f8efed |
  | --surface (section bands) | #2e212d | #f1e3e0 |
  | --text | #f6ebee | #3d2a38 |
  | --muted (secondary text) | #dfccd4 | #5c4656 |
  | --label (dates, eyebrows) | #b9a3ad | #6e5869 |
  | --link (links and accent text) | #e8c3b9 | #8f4f60 |
  | --deco (line drawings only, never text) | #d9a7a0 | #c98f98 |
  | --button-bg / --button-fg | #e8c3b9 / #251a25 | #3d2a38 / #f8efed |
  | --footer-bg / --footer-text | #1b131b / #eee0e4 | #3d2a38 / #f6ebee |
  | --rule | rgba(246,235,238,.18) | rgba(61,42,56,.18) |

- Every existing colour in global.css and the .astro files reads from these variables. No cream,
  sage, forest or terracotta values are left.
- A toggle button in the site header (top right) flips `data-theme` on `<html>`. In dark mode it
  shows a sun icon and the text "Light" with aria-label "Switch to light mode"; in light mode a moon
  icon, "Dark", and "Switch to dark mode". It's a pill: fully rounded, 1px --rule border, Source Sans 3
  uppercase, letter-spaced, at least 44px tall.
- First visit: the mode follows `prefers-color-scheme`. Once the visitor uses the toggle, the choice
  is saved in localStorage and used on every page after that.
- A small inline script in `<head>` sets `data-theme` before the page paints, so there's no flash of
  the wrong mode. `color-scheme` and the `theme-color` meta match the mode.
- The logic that decides the starting mode lives in a small function in src/lib, with tests: a saved
  choice wins, then the system setting, then light.

## Out of scope
- Header layout, the blossom ornament and the sign-off (ticket 02).
- Arches, fireflies and pill-shaped `.button` styles (ticket 03).

## Pointers
- src/styles/global.css (palette variables at the top)
- src/layouts/Base.astro (header, `<head>`, theme-color meta)
- tests/ (Vitest)

## Constraints
- Astro and plain CSS. No new dependencies.
- Text colours keep at least 4.5:1 contrast on their background. --deco is for drawings only.
- If localStorage isn't available, the toggle still works for the current page and nothing breaks.
