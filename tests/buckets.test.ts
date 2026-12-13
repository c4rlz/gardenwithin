import { describe, expect, test } from 'vitest';
import { bucketSlug, bucketUrl, bucketsInUse } from '../src/lib/buckets';

describe('bucket pages', () => {
  test('each bucket gets a tidy URL', () => {
    expect(bucketSlug('Cycles & nature')).toBe('cycles-and-nature');
    expect(bucketSlug('Unlearning')).toBe('unlearning');
    expect(bucketSlug('Everyday magic')).toBe('everyday-magic');
    expect(bucketUrl('Belonging')).toBe('/blog/bucket/belonging');
  });

  test('only buckets with posts are offered, in the usual order', () => {
    const posts = [{ data: { bucket: 'Belonging' as const } }, { data: {} }, { data: { bucket: 'Cycles & nature' as const } }, { data: { bucket: 'Belonging' as const } }];
    expect(bucketsInUse(posts)).toEqual(['Cycles & nature', 'Belonging']);
  });

  test('with no posts tagged, there are no buckets to filter by', () => {
    expect(bucketsInUse([{ data: {} }, { data: {} }])).toEqual([]);
  });
});
