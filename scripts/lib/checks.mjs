// Checks that stop a broken Field Note or season line from going live. Each returns problems in plain words;
// scripts/check-posts.mjs and scripts/check-links.mjs print them and fail the build.

import { REF_PREFIX, photoRefs } from './photos.mjs';

const SITE = /^https?:\/\/(www\.)?gardenwithin\.ca(?=\/|$)/;

/**
 * Before the build: every photo a post uses is in src/assets/blog (drafts too, since the build loads
 * them), and published posts have writing in them. `posts` is [{ file, text }]; `photoExists(name)`
 * says whether src/assets/blog/<name> is there.
 */
export function findPostProblems(posts, photoExists) {
  const problems = [];
  for (const { file, text } of posts) {
    const [, frontmatter = '', body = text] = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? [];
    for (const ref of photoRefs(text)) {
      const name = ref.slice(REF_PREFIX.length);
      if (!photoExists(name)) problems.push(`${file} uses the photo ${name}, which isn’t in src/assets/blog`);
    }
    const draft = /^draft:\s*true\s*$/m.test(frontmatter);
    if (!draft && body.trim() === '') problems.push(`${file} is published but has no writing in it`);
  }
  return problems;
}

/**
 * Before the build: no post takes the address of another page: a year (/blog/2026 is that year's
 * Field Notes page) or "draft" (/blog/draft lists the drafts).
 * `files` are the post filenames, drafts too, since a draft gets published later.
 */
export function findSlugProblems(files) {
  return files.flatMap((file) => {
    const slug = file.replace(/\.md$/, '');
    if (/^\d{4}$/.test(slug)) return [`${file} has the same address as the ${slug} Field Notes page (/blog/${slug}); rename it`];
    if (slug === 'draft') return [`${file} has the same address as the drafts page (/blog/draft); rename it`];
    return [];
  });
}

/** The longest a season line can be, in characters (an emoji counts as one). */
export const SEASON_LINE_MAX = 80;

/**
 * Before the build: src/content/season-lines.json has one line per season per year, none too long.
 * `entries` is the parsed file; wrong types and unknown seasons are left to the schema in
 * src/lib/season-lines.ts.
 */
export function findSeasonLineProblems(entries) {
  const problems = [];
  const seen = new Set();
  for (const { year, season, line } of entries) {
    const key = `${season} ${year}`;
    if (seen.has(key)) problems.push(`Season lines: ${key} has more than one line; keep one`);
    seen.add(key);
    const length = typeof line === 'string' ? [...line.trim()].length : 0;
    if (length > SEASON_LINE_MAX) problems.push(`Season lines: the ${key} line is ${length} characters; keep it to ${SEASON_LINE_MAX}`);
  }
  return [...new Set(problems)];
}

/**
 * After the build: every link and image on the site that points at the site itself leads somewhere.
 * `pages` is [{ file, html }] with paths relative to dist/; `fileExists(path)` checks dist/;
 * `redirects` are the old addresses in public/_redirects.
 */
export function findLinkProblems(pages, fileExists, redirects = []) {
  const problems = new Set();
  for (const { file, html } of pages) {
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
      const local = SITE.test(url) ? url.replace(SITE, '') || '/' : url;
      const target = local.split(/[?#]/)[0];
      if (!target.startsWith('/') || target.startsWith('//')) continue; // another site, mailto:, #section…
      if (resolves(target, fileExists) || redirects.includes(target)) continue;
      problems.add(`${pageAddress(file)} links to ${target}, which doesn’t exist`);
    }
  }
  return [...problems];
}

// Pages build to <name>.html and are served without the extension (see astro.config.mjs).
function resolves(target, fileExists) {
  const file = decodeURI(target).replace(/^\/|\/$/g, '');
  if (file === '') return fileExists('index.html');
  return fileExists(file) || fileExists(`${file}.html`) || fileExists(`${file}/index.html`);
}

function pageAddress(file) {
  return '/' + file.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
}
