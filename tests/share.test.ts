import { describe, expect, test } from 'vitest';
import { shareText } from '../src/lib/share';

describe('shareText (what the share button copies)', () => {
  test('is the question, one space, then the post address', () => {
    expect(shareText('What is ready to bloom?', 'https://gardenwithin.ca/blog/grief')).toBe(
      'What is ready to bloom? https://gardenwithin.ca/blog/grief',
    );
  });
});
