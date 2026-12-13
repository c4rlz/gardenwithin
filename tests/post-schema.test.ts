import { describe, expect, test } from 'vitest';
import { z } from 'astro/zod';
import { BUCKETS, postSchema } from '../src/lib/post-schema';

// A stand-in for Astro's image() helper: covers are just paths here.
const schema = postSchema(() => z.string());
const post = (fields: Record<string, unknown> = {}) => ({ title: 'Grief', date: '2024-05-01', ...fields });

describe('postSchema (the Field Notes frontmatter)', () => {
  test('a post without a question is fine, and has no question', () => {
    const result = schema.safeParse(post());
    expect(result.success).toBe(true);
    expect(result.data?.question).toBeUndefined();
  });

  test('a post with a question keeps it', () => {
    const result = schema.safeParse(post({ question: 'What is ready to bloom?' }));
    expect(result.success).toBe(true);
    expect(result.data?.question).toBe('What is ready to bloom?');
  });

  test('a question cleared in Pages CMS counts as no question', () => {
    expect(schema.parse(post({ question: '' })).question).toBeUndefined();
    expect(schema.parse(post({ question: null })).question).toBeUndefined();
  });

  test('a question that is not text is rejected', () => {
    expect(schema.safeParse(post({ question: 42 })).success).toBe(false);
  });

  test('each of the four buckets is accepted and kept', () => {
    for (const bucket of BUCKETS) {
      const result = schema.safeParse(post({ bucket }));
      expect(result.success).toBe(true);
      expect(result.data?.bucket).toBe(bucket);
    }
  });

  test('any other bucket is rejected', () => {
    for (const bucket of ['Nature', 'cycles & nature', 'Cycles and nature', 42]) {
      expect(schema.safeParse(post({ bucket })).success).toBe(false);
    }
  });

  test('a post without a bucket, or with one cleared in Pages CMS, has no bucket', () => {
    expect(schema.parse(post()).bucket).toBeUndefined();
    expect(schema.parse(post({ bucket: '' })).bucket).toBeUndefined();
    expect(schema.parse(post({ bucket: null })).bucket).toBeUndefined();
  });

  test('the other fields behave as before', () => {
    const data = schema.parse(post({ description: '', cover: null }));
    expect(data.draft).toBe(false);
    expect(data.coverAlt).toBe('');
    expect(data.description).toBeUndefined();
    expect(data.cover).toBeUndefined();
    expect(data.date).toEqual(new Date('2024-05-01'));
    expect(schema.safeParse({ date: '2024-05-01' }).success).toBe(false);
  });
});
