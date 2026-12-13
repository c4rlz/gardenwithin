import { describe, expect, test } from 'vitest';
import { highlightExcerpt, resultHref, resultLine, resultsHeading, searchTags } from '../src/lib/search';

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe('searchTags (season and bucket are searchable)', () => {
  test('names the season and the bucket', () => {
    expect(searchTags(day('2026-10-05'), 'Unlearning')).toBe('Libra season · Unlearning');
  });

  test('is just the season without a bucket', () => {
    expect(searchTags(day('2026-10-05'))).toBe('Libra season');
  });

  test('finds Capricorn on both sides of New Year', () => {
    expect(searchTags(day('2026-01-05'))).toBe('Capricorn season');
    expect(searchTags(day('2026-12-25'))).toBe('Capricorn season');
  });

  test('follows the season edges', () => {
    expect(searchTags(day('2026-09-21'))).toBe('Virgo season');
    expect(searchTags(day('2026-09-22'))).toBe('Libra season');
  });
});

describe('highlightExcerpt (matching words highlighted, safely)', () => {
  test('keeps the highlight marks', () => {
    expect(highlightExcerpt('a season of <mark>release</mark> and rest')).toBe('a season of <mark>release</mark> and rest');
  });

  test('escapes markup, ampersands and quotes in the text', () => {
    expect(highlightExcerpt('<script>alert(1)</script> salt & "sea" it\'s <mark>moon</mark>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt; salt &amp; &quot;sea&quot; it&#39;s <mark>moon</mark>',
    );
  });

  test('does not let a mark with attributes through', () => {
    const html = highlightExcerpt('<mark onclick="steal()">moon</mark>');
    expect(html).not.toContain('<mark onclick');
    expect(html).toBe('&lt;mark onclick=&quot;steal()&quot;&gt;moon</mark>');
  });

  test('copes with an excerpt with no marks', () => {
    expect(highlightExcerpt('just words')).toBe('just words');
    expect(highlightExcerpt('')).toBe('');
  });
});

describe('resultHref (results link to the post)', () => {
  test('drops .html', () => {
    expect(resultHref('/blog/grief.html')).toBe('/blog/grief');
  });

  test('leaves a clean address alone', () => {
    expect(resultHref('/blog/grief')).toBe('/blog/grief');
  });
});

describe('resultsHeading', () => {
  test('counts one note or many, with curly quotes around the query', () => {
    expect(resultsHeading(1, 'moon')).toBe('1 note found for “moon”');
    expect(resultsHeading(9, 'moon')).toBe('9 notes found for “moon”');
  });
});

describe('resultLine', () => {
  test('puts the season before the date', () => {
    expect(resultLine('Libra season', 'October 5, 2026')).toBe('Libra season · October 5, 2026');
  });
});
