# Bucket labels on Field Notes, with arched post cards

## Context
Field Notes belong to the same four buckets used on Instagram and in the Garden Within app. Carly
tags posts herself in Pages CMS, so the field is optional. Builds on tickets 01 and 03.

## Acceptance criteria
- New optional frontmatter field `bucket`, one of exactly: "Cycles & nature", "Unlearning",
  "Everyday magic", "Belonging". It's added to src/content.config.ts and to .pages.yml as a select
  field labelled "Bucket".
- Post cards and the post page show the bucket as a small label (Source Sans 3, uppercase,
  letter-spaced, --link colour) beside the date, when it's set.
- Post card photos use an oval arch (border-radius about `999px 999px 999px 999px / 180px 180px 16px 16px`).
- Posts without a bucket render without a label.
- A test checks that a valid bucket is accepted and any other value is rejected.

## Out of scope
- Filtering the Field Notes index by bucket (not ticketed yet).
- Tagging existing posts. Don't edit their frontmatter; Carly does that in Pages CMS.

## Pointers
- src/content.config.ts
- .pages.yml
- src/components/PostCard.astro
- src/pages/blog/[slug].astro

## Constraints
- No new dependencies.
