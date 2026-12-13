import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { postSchema } from './lib/post-schema';

// Field Notes, edited in Pages CMS (.pages.yml). Each post is src/content/blog/<slug>.md and its
// filename is its URL (/blog/<slug>), matching the old Squarespace slugs. Images live in src/assets/blog/.
// Cover and description can be left empty (handy for drafts); getPosts() in src/lib/posts.ts fills them in.
// The optional question ends the post with a card and a button to share it.
// The optional bucket (one of BUCKETS) shows as a label beside the date.
// The fields are in src/lib/post-schema.ts, so the tests can check them.
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: ({ image }) => postSchema(image),
});

export const collections = { blog };
