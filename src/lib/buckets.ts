import { BUCKETS } from './post-schema';

export type Bucket = (typeof BUCKETS)[number];

/** The bucket's URL slug: "Cycles & nature" → "cycles-and-nature". */
export function bucketSlug(bucket: Bucket) {
  return bucket.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Each bucket's Field Notes live at /blog/bucket/<slug>. */
export function bucketUrl(bucket: Bucket) {
  return `/blog/bucket/${bucketSlug(bucket)}`;
}

/** The buckets at least one post is tagged with, in the usual order. Untagged posts count for none. */
export function bucketsInUse(posts: { data: { bucket?: Bucket } }[]): Bucket[] {
  const used = new Set(posts.map((post) => post.data.bucket));
  return BUCKETS.filter((bucket) => used.has(bucket));
}
