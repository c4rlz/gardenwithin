import { describe, expect, test } from 'vitest';
import { SEASON_NAMES, gardenBegan, notesCount, restingLine, scrapbookYear, seasonId, seasonOf, seasonRange, seasonStrip } from '../src/lib/seasons';

const post = (date: string) => ({ data: { date: new Date(date) } });
const posts = (...dates: string[]) => dates.map(post);
const dates = (list: { data: { date: Date } }[]) => list.map((p) => p.data.date.toISOString().slice(0, 10));

// This repo's published Field Notes, as of the scrapbook's first build.
const real = posts(
  '2026-11-05', '2026-10-25',
  '2026-10-21', '2026-10-15', '2026-10-14', '2026-10-09', '2026-10-06', '2026-10-05', '2026-09-30', '2026-09-28', '2026-09-22',
  '2026-07-15', '2026-07-11',
  '2026-05-18',
);
const today = new Date('2026-12-13');

describe('seasonOf', () => {
  test.each([
    ['2026-12-22', 'Capricorn'], ['2026-01-19', 'Capricorn'],
    ['2026-01-20', 'Aquarius'], ['2026-02-18', 'Aquarius'],
    ['2026-02-19', 'Pisces'], ['2026-03-20', 'Pisces'],
    ['2026-03-21', 'Aries'], ['2026-04-19', 'Aries'],
    ['2026-04-20', 'Taurus'], ['2026-05-20', 'Taurus'],
    ['2026-05-21', 'Gemini'], ['2026-06-20', 'Gemini'],
    ['2026-06-21', 'Cancer'], ['2026-07-22', 'Cancer'],
    ['2026-07-23', 'Leo'], ['2026-08-22', 'Leo'],
    ['2026-08-23', 'Virgo'], ['2026-09-21', 'Virgo'],
    ['2026-09-22', 'Libra'], ['2026-10-22', 'Libra'],
    ['2026-10-23', 'Scorpio'], ['2026-11-21', 'Scorpio'],
    ['2026-11-22', 'Sagittarius'], ['2026-12-21', 'Sagittarius'],
  ])('%s is %s, on the boundary', (date, season) => {
    expect(seasonOf(new Date(date))).toBe(season);
  });

  test('the days either side of each boundary fall in the neighbouring season', () => {
    const outside = [
      ['2026-12-21', 'Sagittarius'], ['2026-01-20', 'Aquarius'],
      ['2026-01-19', 'Capricorn'], ['2026-02-19', 'Pisces'],
      ['2026-02-18', 'Aquarius'], ['2026-03-21', 'Aries'],
      ['2026-03-20', 'Pisces'], ['2026-04-20', 'Taurus'],
      ['2026-04-19', 'Aries'], ['2026-05-21', 'Gemini'],
      ['2026-05-20', 'Taurus'], ['2026-06-21', 'Cancer'],
      ['2026-06-20', 'Gemini'], ['2026-07-23', 'Leo'],
      ['2026-07-22', 'Cancer'], ['2026-08-23', 'Virgo'],
      ['2026-08-22', 'Leo'], ['2026-09-22', 'Libra'],
      ['2026-09-21', 'Virgo'], ['2026-10-23', 'Scorpio'],
      ['2026-10-22', 'Libra'], ['2026-11-22', 'Sagittarius'],
      ['2026-11-21', 'Scorpio'], ['2026-12-22', 'Capricorn'],
    ];
    for (const [date, season] of outside) expect(seasonOf(new Date(date)), date).toBe(season);
  });

  test('Capricorn runs over New Year, and Feb 29 is Pisces', () => {
    expect(seasonOf(new Date('2026-12-31'))).toBe('Capricorn');
    expect(seasonOf(new Date('2027-01-01'))).toBe('Capricorn');
    expect(seasonOf(new Date('2028-02-29'))).toBe('Pisces');
  });

  test('reads the day in UTC, whatever the machine’s time zone', () => {
    expect(seasonOf(new Date('2026-09-22T00:00Z'))).toBe('Libra');
    expect(seasonOf(new Date('2026-09-21T23:59Z'))).toBe('Virgo');
  });
});

test('SEASON_NAMES lists all 12 in calendar order, Capricorn first', () => {
  expect(SEASON_NAMES).toEqual(['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius']);
});

describe('labels', () => {
  test('note counts', () => {
    expect(notesCount(1)).toBe('1 note');
    expect(notesCount(9)).toBe('9 notes');
  });

  test('resting lines', () => {
    expect(restingLine(['Gemini'])).toBe('Gemini season');
    expect(restingLine(['Virgo', 'Leo'])).toBe('Virgo & Leo seasons');
    expect(restingLine(['Virgo', 'Leo', 'Cancer'])).toBe('Virgo, Leo & Cancer seasons');
  });

  test('date ranges, with Capricorn in its two pieces', () => {
    expect(seasonRange('Libra')).toBe('Sep 22 – Oct 22');
    expect(seasonRange('Capricorn')).toBe('Dec 22 – Jan 19');
    expect(seasonRange('Capricorn', 'jan')).toBe('Jan 1 – 19');
    expect(seasonRange('Capricorn', 'dec')).toBe('Dec 22 – 31');
  });

  test('section ids', () => {
    expect(seasonId('Libra')).toBe('libra');
    expect(seasonId('Capricorn', 'jan')).toBe('capricorn');
    expect(seasonId('Capricorn', 'dec')).toBe('capricorn-december');
    expect(seasonId('Libra', undefined, 2025)).toBe('libra-2025');
  });

  test('the garden began with the oldest post', () => {
    expect(gardenBegan(real)).toBe('May 2026');
  });
});

describe('scrapbookYear', () => {
  test('this repo’s notes, newest first', () => {
    const blocks = scrapbookYear(real, 2026, today);
    expect(blocks.map((b) => (b.kind === 'season' ? `${b.season} ${b.posts.length}` : b.kind === 'resting' ? `resting ${b.seasons.join(' & ')}` : `${b.kind} ${b.season}`))).toEqual([
      'now-empty Sagittarius',
      'Scorpio 2',
      'Libra 9',
      'resting Virgo & Leo',
      'Cancer 2',
      'resting Gemini',
      'Taurus 1',
    ]);
  });

  test('a season of 9 shows 6 and keeps 3 for "Show more", newest first', () => {
    const libra = scrapbookYear(real, 2026, today).find((b) => b.kind === 'season' && b.season === 'Libra');
    if (libra?.kind !== 'season') throw new Error('no Libra');
    expect(dates(libra.shown)).toEqual(['2026-10-21', '2026-10-15', '2026-10-14', '2026-10-09', '2026-10-06', '2026-10-05']);
    expect(dates(libra.more)).toEqual(['2026-09-30', '2026-09-28', '2026-09-22']);
  });

  test('December Capricorn sits at the top of its year and January Capricorn at the bottom', () => {
    const blocks = scrapbookYear(posts('2026-12-28', '2026-12-22', '2026-06-01', '2026-01-19', '2026-01-01'), 2026, new Date('2026-12-31'));
    expect(blocks[0]).toMatchObject({ kind: 'season', season: 'Capricorn', part: 'dec' });
    const bottom = blocks.at(-1);
    expect(bottom).toMatchObject({ kind: 'season', season: 'Capricorn', part: 'jan' });
    if (bottom?.kind === 'season') expect(dates(bottom.posts)).toEqual(['2026-01-19', '2026-01-01']);
  });

  test('nothing before the first post or after today', () => {
    const blocks = scrapbookYear(posts('2026-06-01'), 2026, new Date('2026-08-01'));
    expect(blocks).toEqual([
      { kind: 'now-empty', season: 'Leo', part: undefined },
      { kind: 'resting', seasons: ['Cancer'] },
      expect.objectContaining({ kind: 'season', season: 'Gemini' }),
    ]);
  });

  test('the current season is only shown empty when it has no posts', () => {
    const blocks = scrapbookYear(posts('2026-12-01', '2026-11-01'), 2026, today);
    expect(blocks.map((b) => b.kind)).toEqual(['season', 'season']);
    expect(blocks.some((b) => b.kind === 'now-empty')).toBe(false);
  });

  test('an older year shows its whole span after the first post', () => {
    const blocks = scrapbookYear(posts('2026-03-01', '2025-11-01'), 2025, today);
    expect(blocks[0]).toEqual({ kind: 'resting', seasons: ['Capricorn', 'Sagittarius'] });
    expect(blocks.at(-1)).toMatchObject({ kind: 'season', season: 'Scorpio' });
  });
});

describe('seasonStrip', () => {
  test('12 seasons in calendar order with counts, dots capped at 6 and now marked', () => {
    const strip = seasonStrip(real, 2026, today);
    expect(strip.map((s) => s.season)).toEqual(SEASON_NAMES);
    expect(strip.find((s) => s.season === 'Libra')).toEqual({ season: 'Libra', id: 'libra', count: 9, dots: 6, now: false, empty: false });
    expect(strip.find((s) => s.season === 'Taurus')).toMatchObject({ count: 1, dots: 1, empty: false });
    expect(strip.find((s) => s.season === 'Sagittarius')).toMatchObject({ count: 0, now: true, empty: true });
    expect(strip.filter((s) => s.now)).toHaveLength(1);
    expect(strip.filter((s) => s.empty).map((s) => s.season)).toEqual(['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Gemini', 'Leo', 'Virgo', 'Sagittarius']);
  });

  test('Capricorn counts both pieces and links to December first', () => {
    const both = seasonStrip(posts('2026-12-25', '2026-01-05'), 2026, today).find((s) => s.season === 'Capricorn');
    expect(both).toMatchObject({ count: 2, id: 'capricorn-december' });
    const january = seasonStrip(posts('2026-01-05'), 2026, today).find((s) => s.season === 'Capricorn');
    expect(january).toMatchObject({ count: 1, id: 'capricorn' });
  });
});
