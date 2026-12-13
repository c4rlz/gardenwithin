import { z } from 'astro/zod';

// The Field Notes schema, kept apart from src/content.config.ts (which imports astro:content)
// so the tests can load it. Fields Pages CMS saves as empty count as not set.
export const emptyToUndefined = (value: unknown) => (value === '' || value === null ? undefined : value);

/** The four buckets, shared with Instagram and the Garden Within app. Keep in step with the Bucket select in .pages.yml. */
export const BUCKETS = ['Cycles & nature', 'Unlearning', 'Everyday magic', 'Belonging'] as const;

/** `image` is Astro's image() helper from the collection's schema context. */
export const postSchema = <T extends z.ZodType>(image: () => T) =>
  z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.preprocess(emptyToUndefined, z.string().optional()),
    cover: z.preprocess(emptyToUndefined, image().optional()),
    coverAlt: z.string().default(''),
    draft: z.boolean().default(false),
    question: z.preprocess(emptyToUndefined, z.string().trim().optional()),
    bucket: z.preprocess(emptyToUndefined, z.enum(BUCKETS).optional()),
  });
