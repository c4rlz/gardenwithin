import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import starter from '../src/content/season-lines.json';
import { seasonLine, seasonLinesSchema } from '../src/lib/season-lines';
import { SEASON_NAMES } from '../src/lib/seasons';

describe('seasonLinesSchema', () => {
  test('a valid entry passes, with its line trimmed', () => {
    expect(seasonLinesSchema.parse([{ year: 2026, season: 'Libra', line: '  release, balance, and a brand new chapter ' }])).toEqual([
      { year: 2026, season: 'Libra', line: 'release, balance, and a brand new chapter' },
    ]);
  });

  test('an empty line, an unknown season or a year that isn’t whole is rejected', () => {
    expect(seasonLinesSchema.safeParse([{ year: 2026, season: 'Libra', line: '' }]).success).toBe(false);
    expect(seasonLinesSchema.safeParse([{ year: 2026, season: 'Libra', line: '   ' }]).success).toBe(false);
    expect(seasonLinesSchema.safeParse([{ year: 2026, season: 'Libra ', line: 'x' }]).success).toBe(false);
    expect(seasonLinesSchema.safeParse([{ year: 2026, season: 'libra', line: 'x' }]).success).toBe(false);
    expect(seasonLinesSchema.safeParse([{ year: 2026.5, season: 'Libra', line: 'x' }]).success).toBe(false);
  });

  // The lines are edited in Pages CMS, so check the file is valid rather than what it says.
  test('the season lines file is valid', () => {
    expect(() => seasonLinesSchema.parse(starter)).not.toThrow();
  });

  test('the Season select in .pages.yml offers every season', () => {
    const config = readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8');
    expect(config).toContain(`values: [${SEASON_NAMES.map((name) => `"${name}"`).join(', ')}]`);
  });
});

describe('seasonLine', () => {
  const lines = seasonLinesSchema.parse([
    { year: 2026, season: 'Libra', line: 'release, balance, and a brand new chapter' },
    { year: 2025, season: 'Virgo', line: 'tending' },
    { year: 2026, season: 'Capricorn', line: 'roots' },
  ]);

  test('finds the line for a year and season', () => {
    expect(seasonLine(lines, 2026, 'Libra')).toBe('release, balance, and a brand new chapter');
    expect(seasonLine(lines, 2025, 'Virgo')).toBe('tending');
    expect(seasonLine(lines, 2026, 'Capricorn')).toBe('roots');
  });

  test('the same season in another year, or a season with no line, has none', () => {
    expect(seasonLine(lines, 2025, 'Libra')).toBeUndefined();
    expect(seasonLine(lines, 2026, 'Scorpio')).toBeUndefined();
    expect(seasonLine([], 2026, 'Libra')).toBeUndefined();
  });
});
