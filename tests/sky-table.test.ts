import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';
import { buildSkyTable } from '../src/lib/sky-table';
import { localDate, lookupSky, shortDate, skyLines, type SkyTable } from '../src/lib/today';

const table = buildSkyTable('2026-12-12');

function dayAfter(date: string): string {
  return new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);
}

describe('the moon card', () => {
  test('2026-12-12 is a waxing crescent in Aquarius, with a full moon next on Dec 23', () => {
    const sky = lookupSky(table, '2026-12-12')!;
    expect(sky.moon).toEqual({ phase: 'Waxing crescent', sign: 'Aquarius', next: { kind: 'Full moon', date: '2026-12-23' } });
    expect(skyLines(sky).moon).toEqual({ title: 'Waxing crescent in Aquarius', line: 'Full moon on Dec 23.' });
  });

  test('a full moon today or tomorrow says so', () => {
    expect(skyLines(lookupSky(table, '2026-12-23')!).moon.line).toBe('Full moon today.');
    expect(skyLines(lookupSky(table, '2026-12-22')!).moon.line).toBe('Full moon tomorrow.');
  });
});

describe('the astrological year card', () => {
  test('2026-12-12 is Sagittarius season, with Capricorn beginning Dec 21', () => {
    const sky = lookupSky(table, '2026-12-12')!;
    expect(sky.sun).toEqual({ sign: 'Sagittarius', next: { sign: 'Capricorn', date: '2026-12-21' } });
    expect(skyLines(sky).year).toEqual({ title: 'Sagittarius season', line: 'Capricorn season begins Dec 21.' });
  });

  test('the day the sign changes, the new season has begun', () => {
    const sky = lookupSky(table, '2026-12-21')!;
    expect(sky.sun.sign).toBe('Capricorn');
    expect(sky.sun.next.sign).toBe('Aquarius');
  });

  test('the day before, it begins tomorrow', () => {
    expect(skyLines(lookupSky(table, '2026-12-20')!).year.line).toBe('Capricorn season begins tomorrow.');
  });
});

describe('lookupSky', () => {
  test('returns nothing past the end of the table', () => {
    expect(lookupSky(table, dayAfter(table.end))).toBeNull();
  });

  test('returns nothing before the start of the table', () => {
    expect(lookupSky(table, '2026-12-11')).toBeNull();
  });

  test('still has a next moon and sign on the last day', () => {
    expect(lookupSky(table, table.end)).not.toBeNull();
  });
});

describe('the table', () => {
  test('covers two years', () => {
    expect(table.end).toBe('2028-12-12');
    expect(table.moon).toHaveLength(732);
  });

  test('is small once gzipped', () => {
    expect(gzipSync(JSON.stringify(table satisfies SkyTable)).length).toBeLessThan(20_000);
  });
});

describe('dates', () => {
  test('shortDate reads the string, not a UTC date', () => {
    expect(shortDate('2026-12-23')).toBe('Dec 23');
    expect(shortDate('2027-01-07')).toBe('Jan 7');
  });

  test('localDate is the reader’s own calendar day', () => {
    expect(localDate(new Date(2026, 11, 12, 23, 30))).toBe('2026-12-12');
  });
});

test('the browser lookup never pulls in astronomy code', () => {
  const source = readFileSync(new URL('../src/lib/today.ts', import.meta.url), 'utf8');
  expect(source).not.toMatch(/from ['"]astronomy-engine['"]/);
  const fromSky = source.match(/^import .* from ['"]\.\/sky['"];?$/gm) ?? [];
  expect(fromSky.every((line) => line.startsWith('import type '))).toBe(true);
});
