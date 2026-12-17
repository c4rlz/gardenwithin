import { getCollection, type CollectionEntry } from 'astro:content';
import defaultCover from '../assets/ferns.jpg';
import { firstSentence } from './excerpt';

/** Published Field Notes, newest first, with a cover and description filled in where they were left empty. */
export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map(withFallbacks).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Drafts, for their preview pages only (see draftUrl). */
export async function getDrafts() {
  const drafts = await getCollection('blog', ({ data }) => data.draft);
  return drafts.map(withFallbacks);
}

/** Where a draft can be seen before it's published. Not linked from anywhere, and kept out of search. */
export function draftUrl(id: string) {
  return `/blog/draft/${id}`;
}

export type Post = ReturnType<typeof withFallbacks>;

function withFallbacks(post: CollectionEntry<'blog'>) {
  const { cover = defaultCover, description = firstSentence(post.body ?? '') } = post.data;
  return { ...post, data: { ...post.data, cover, description } };
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Card photo settings, shared so a post page can reuse the exact files the card already loaded. */
export const cardImage = { widths: [400, 600, 800], width: 800, height: 600, fit: 'cover' as const, quality: 62, sizes: '(min-width: 60rem) 30vw, 90vw' };

/** Square polaroid photo settings for the Field Notes scrapbook. */
export const polaroidImage = { widths: [300, 450, 600], width: 600, height: 600, fit: 'cover' as const, quality: 62, sizes: '(min-width: 60rem) 14rem, (min-width: 40rem) 30vw, 45vw' };

/** Pairs a post's card photo with its cover so the browser can morph one into the other. */
export function coverTransitionName(id: string) {
  return `cover-${id}`;
}
