# The Garden Within

The website for [gardenwithin.ca](https://gardenwithin.ca): field notes on living in rhythm with my inner seasons, plus tools and a way to work with me. Moved off Squarespace in 2026.

Built with [Astro](https://astro.build) and plain CSS. The only JavaScript is a few lines that fade photos in as they load, the light and dark mode toggle, the contact form sending in the background, and the home page's "Today in the garden" band looking up the reader's day in a sky table worked out at build time (the band stays hidden without JavaScript), and the Field Notes search, which loads a [Pagefind](https://pagefind.app) index built with the site the first time someone types (the field stays hidden without JavaScript); page transitions use the browser's built-in view transitions.

## Run it

Needs Node 22.12+; developed on Node 26 (`nvm use` picks it up from `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # check posts, type-check, build to dist/, index posts for search, then check links
npm run preview   # serve the built site
npm test          # tests for the post checks, photo tidy-up, sky table and questions
```

## Write a Field Note

Posts are edited in [Pages CMS](https://app.pagescms.org): sign in with GitHub, open this repo, then **Field Notes → Add an entry**. Saving commits to `main` and Cloudflare rebuilds the site in a minute or two. Tick **Draft** to save without publishing. Cover photo and description can be left empty: a post without a cover uses a photo of ferns, and one without a description uses its first sentence. **Bucket** is optional too; when it's set, it shows as a label beside the date.

If a save would break the site, it doesn't go live (the site stays as it was) and GitHub emails you what's wrong, e.g. "grief.md uses the photo x.jpg, which isn't in src/assets/blog" or "/blog/grief links to /blog/greif, which doesn't exist". Fix it in Pages CMS and save again. The checks: every photo a post uses exists, published posts have writing in them, and every link to a page on the site leads somewhere (`scripts/check-posts.mjs`, `scripts/check-links.mjs`).

The title sets the URL when a post is created ("My new note" → `/blog/my-new-note`); changing the title later keeps the URL. The editor's fields and folders are defined in `.pages.yml`.

Posts are plain Markdown, so editing the files directly works too:

```md
---
title: "A new note"
date: 2026-10-08
description: "One or two sentences for the card and search results."
cover: ../../assets/blog/a-new-note.jpg
coverAlt: "What's in the photo"
draft: true
---

Write here. Images: ![alt text](../../assets/blog/another-photo.jpg)
```

Full-size photos are fine. After each save, a GitHub Action (`.github/workflows/tidy-photos.yml`) names a post's photos after it (`my-new-note.jpg` for the cover, then `my-new-note-2.jpg`… for photos in the post), updates the post to match, shrinks originals to 2400px on the long side, and removes every photo's metadata, including where it was taken. If Pages CMS then says the post changed, reload it. To run the same tidy-up locally: `npm run photos`. The build makes the small compressed copies visitors actually download.

The repo is public and keeps every upload in its history, even after the tidy-up, so strip location **before** uploading. In Lightroom, save an export preset: JPEG, quality 80, long edge 2400px, and under **Metadata**, include **Copyright Only** with **Remove Location Info** and **Remove Person Info** ticked.

To get photos ready before uploading (HEIC, PNG, WebP… → JPEG, upright, 2400px, compressed, location data stripped): `npm run compress -- ~/Downloads/IMG_5118.HEIC ~/Desktop/some-folder`. Copies land in `./compressed`; originals aren't touched. Options: `-o <dir>`, `-m <px>`, `-q <quality>`. Run `npm link` once in this folder to use it from anywhere as `garden-compress`.

### Cropping photos

Photos are cropped to fit their frame, from the middle out, so keep the subject near the centre.

| Where | Shape | Crop to |
| --- | --- | --- |
| Home hero (`src/assets/home-hero.jpg`) | Oval arch | 4:5 portrait, with space above the subject: the arch cuts off the top corners |
| About (`src/assets/home-about.jpg`) | Rounded rectangle | 4:5 portrait |
| Field Notes cards | Rounded rectangle | 4:3 landscape |
| Cover at the top of a Field Note | Rounded rectangle | 3:2 landscape |

A Field Note's cover is used for both its card and the top of the post, so a landscape photo with the subject in the middle suits both. Portrait covers work too, but only a band across the middle shows.

Every post ends with the handwritten "Xo, C" automatically; no need to add it.

## Questions to sit with

The home page's "Today in the garden" band ends with a question chosen for the reader's day. Edit them in Pages CMS under **Questions**: each has a question, a **Moon phase** and a **Moon sign**, and either can be left as **Any**.

Each day the site picks from the closest match it has:

1. Questions tied to both today's moon phase and sign (e.g. Full moon + Leo).
2. Otherwise, questions tied to just today's phase together with those tied to just today's sign.
3. Otherwise, questions with Any for both.

When more than one question fits, it moves to the next one each day, so a question tied to both a phase and a sign shows on its own whenever that moon comes round. The questions live in `src/content/questions.json`.

## Season lines

On /blog, each season can have a short handwritten line under its name, e.g. "release, balance, and a brand new chapter" under Libra season 2026. Add them in Pages CMS under **Season lines**: each has a **Year**, a **Season** and the **Line**. Each year's season gets its own line, and a Capricorn line shows on both of that year's Capricorn pieces (Jan 1–19 and Dec 22–31). The build stops if a year and season have two lines or a line is over 80 characters. The lines live in `src/content/season-lines.json`.

## Where things live

| Path | What |
| --- | --- |
| `src/content/site.ts` | All page copy and links. Edit words here. |
| `src/content/questions.json` | The questions to sit with on the home page (Pages CMS edits this) |
| `src/content/season-lines.json` | The handwritten lines under each season on /blog (Pages CMS edits this) |
| `src/content/blog/` | Field Notes, one Markdown file per post (filename = URL) |
| `src/assets/blog/` | Field Notes photos (Pages CMS uploads land here) |
| `.pages.yml` | Pages CMS editor setup |
| `src/pages/` | One file per page; `blog/[slug].astro` renders posts, `blog/index.astro` the Field Notes scrapbook |
| `src/lib/posts.ts` | Post helpers: sorting, card and polaroid photo sizes |
| `src/lib/seasons.ts` | Zodiac seasons from fixed dates, and how the Field Notes scrapbook groups posts into them |
| `src/lib/search.ts` | Field Notes search: the season and bucket words each post adds to the index, and the results' wording and highlighted excerpts. Search only works on the built site (`npm run build && npm run preview`) |
| `src/lib/sky.ts` | Moon, sign and season maths, copied from the Garden Within app (keep it identical) |
| `src/lib/sky-table.ts` | Builds two years of sky (moon phase and sign per day, full and new moons, sun sign changes, wheel of the year festivals) at build time |
| `src/lib/today.ts` | Looks up the reader's day in that table and words the "Today in the garden" cards; runs in the browser |
| `src/lib/questions.ts` | Picks the day's question from the moon's phase and sign; runs in the browser (`question-schema.ts` checks the file at build time) |
| `src/lib/lunar-new-year.ts` | Lunar New Year dates with their element and animal, 2026–2035. Extend it before 2035: a test fails once it covers less than three years ahead, and the Chinese year card hides when it runs out |
| `src/styles/global.css` | Midnight rose palette (light and dark) and fonts, buttons, photo fade-in, page transitions |
| `src/assets/` | Photos used on pages |
| `public/_redirects` | Old Squarespace URLs that moved (post URLs didn't) |
| `wrangler.jsonc` | Cloudflare hosting setup |

## Deploy

Hosted on [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) (free plan) at [gardenwithin.ca](https://gardenwithin.ca). Every push to `main` rebuilds and publishes the site; the Worker's **Deployments** tab in the Cloudflare dashboard has build logs and rollback.

The Worker (**Workers & Pages → gardenwithin**) is connected to this GitHub repo with build command `npm run build` and deploy command `npx wrangler deploy`. `wrangler.jsonc` points it at `dist/`; the build reads `.nvmrc` for the Node version (or set a `NODE_VERSION` build variable). Pages build as `blog.html`-style files so URLs have no trailing slash, matching the old Squarespace ones.

The contact form posts to [Web3Forms](https://web3forms.com), which emails each message; its access key is `contact.formKey` in `src/content/site.ts`.
