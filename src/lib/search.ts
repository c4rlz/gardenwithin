// Field Notes search: the words each post adds to the Pagefind index, and the wording and markup
// of the results on /blog. No astro: imports, so tests can use it.

import { notesCount, seasonOf } from './seasons';

/** The searchable season and bucket for a post: "Libra season · Unlearning". */
export function searchTags(date: Date, bucket?: string) {
  return [`${seasonOf(date)} season`, bucket].filter(Boolean).join(' · ');
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Pagefind's excerpt as safe HTML: everything is escaped, then only bare <mark> and </mark> are put
 * back, so a post's text can never add markup to the page.
 */
export function highlightExcerpt(excerpt: string) {
  return excerpt
    .replace(/[&<>"']/g, (c) => ESCAPES[c])
    .replace(/&lt;(\/?)mark&gt;/g, '<$1mark>');
}

/** Pagefind reports /blog/grief.html (see build.format in astro.config.mjs); the site serves /blog/grief. */
export function resultHref(url: string) {
  return url.replace(/\.html$/, '');
}

/** "1 note found for “moon”", "9 notes found for “moon”". */
export function resultsHeading(n: number, query: string) {
  return `${notesCount(n)} found for “${query}”`;
}

/** "Libra season · October 5, 2026". */
export function resultLine(season: string, date: string) {
  return `${season} · ${date}`;
}
