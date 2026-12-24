import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';
import { LUNAR_NEW_YEARS } from '../src/lib/lunar-new-year';
import { turningPointsBetween } from '../src/lib/sky';
import { WHEEL_NAMES, buildSkyTable } from '../src/lib/sky-table';
import { localDate, longDate, lookupSky, shortDate, skyLines, type SkyTable } from '../src/lib/today';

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

  test('a full moon takes its sign from the moment it is full, not from noon', () => {
    // Full at 6:28 PM on Dec 23, 2026, at 2° Cancer. At noon the moon was still at 28° Gemini.
    expect(skyLines(lookupSky(table, '2026-12-23')!).moon.title).toBe('Full moon in Cancer');
  });

  test('other days still take their sign from noon', () => {
    expect(skyLines(lookupSky(table, '2026-12-22')!).moon.title).toBe('Waxing gibbous in Gemini');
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

describe('the wheel of the year card', () => {
  test('2026-12-12 is between Samhain and Yule, with Yule 9 days away', () => {
    const sky = lookupSky(table, '2026-12-12')!;
    expect(sky.wheel).toEqual({ previous: 'Samhain', today: null, next: { name: 'Yule', date: '2026-12-21' } });
    expect(skyLines(sky).wheel).toEqual({ title: 'Between Samhain and Yule', line: 'Yule is 9 days away.' });
  });

  test('the day before, Yule is tomorrow', () => {
    expect(skyLines(lookupSky(table, '2026-12-20')!).wheel).toEqual({ title: 'Between Samhain and Yule', line: 'Yule is tomorrow.' });
  });

  test('on the day, it is today and the next festival is named', () => {
    const imbolc = table.wheel.find((f) => f.name === 'Imbolc' && f.date > '2026-12-21')!;
    const days = Math.round((Date.parse(imbolc.date) - Date.parse('2026-12-21')) / 86_400_000);
    expect(skyLines(lookupSky(table, '2026-12-21')!).wheel).toEqual({ title: 'Today is Yule', line: `Imbolc is ${days} days away.` });
  });

  test('the day after, it has moved on', () => {
    expect(skyLines(lookupSky(table, '2026-12-22')!).wheel.title).toBe('Between Yule and Imbolc');
  });

  test('uses the eight festival names', () => {
    const names = ['Imbolc', 'Ostara', 'Beltane', 'Litha', 'Lughnasadh', 'Mabon', 'Samhain', 'Yule'];
    expect(new Set(table.wheel.map((f) => f.name))).toEqual(new Set(names));
  });

  test('dates come from turningPointsBetween, as in the app', () => {
    const from = table.wheel[0]!.date;
    const to = table.wheel.at(-1)!.date;
    const app = turningPointsBetween(from, to, 'America/Vancouver').map((e) => ({ date: e.date, name: WHEEL_NAMES[e.name] ?? e.name }));
    expect(table.wheel).toEqual(app);
  });
});

describe('the Chinese year card', () => {
  test('2026-12-12 is the Year of the Fire Horse, until the Fire Goat on Feb 6, 2027', () => {
    const sky = lookupSky(table, '2026-12-12')!;
    expect(sky.chinese?.next.date).toBe('2027-02-06');
    expect(skyLines(sky).chinese).toEqual({ title: 'Year of the Fire Horse', line: 'Until Feb 6, 2027, when the Fire Goat begins.' });
  });

  test('on Lunar New Year 2027 the Fire Goat has begun', () => {
    expect(skyLines(lookupSky(table, '2027-02-06')!).chinese?.title).toBe('Year of the Fire Goat');
  });

  test('just after Lunar New Year 2027, the Earth Monkey is next', () => {
    expect(skyLines(lookupSky(table, '2027-02-07')!).chinese).toEqual({ title: 'Year of the Fire Goat', line: 'Until Jan 26, 2028, when the Earth Monkey begins.' });
  });

  test('once the Lunar New Year table runs out, only that card hides', () => {
    const last = LUNAR_NEW_YEARS.at(-1)!.date;
    const late = buildSkyTable(last);
    const sky = lookupSky(late, last)!;
    expect(sky).not.toBeNull();
    expect(sky.chinese).toBeNull();
    expect(skyLines(sky)).not.toHaveProperty('chinese');
  });
});

describe('the Lunar New Year table', () => {
  test('has one year each from 2026 to 2035, in order', () => {
    expect(LUNAR_NEW_YEARS.map((y) => Number(y.date.slice(0, 4)))).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]);
  });

  test('follows the 60-year cycle', () => {
    const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
    const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
    for (const y of LUNAR_NEW_YEARS) {
      const offset = Number(y.date.slice(0, 4)) - 4; // 4 CE was a Wood Rat year
      expect(y.element).toBe(elements[Math.floor((offset % 10) / 2)]);
      expect(y.animal).toBe(animals[offset % 12]);
    }
  });

  test('covers at least three years past today, so it gets extended before it runs out', () => {
    const today = localDate(new Date());
    const threeYears = `${Number(today.slice(0, 4)) + 3}${today.slice(4)}`;
    expect(LUNAR_NEW_YEARS.at(-1)!.date > threeYears).toBe(true);
  });
});

describe('lookupSky', () => {
  test('returns nothing past the end of the table', () => {
    expect(lookupSky(table, dayAfter(table.end))).toBeNull();
  });

  test('returns nothing before the start of the table', () => {
    expect(lookupSky(table, '2026-12-11')).toBeNull();
  });

  test('still has a next moon, sign, festival and Chinese year on the last day', () => {
    const sky = lookupSky(table, table.end);
    expect(sky).not.toBeNull();
    expect(sky!.chinese).not.toBeNull();
  });

  test('knows the festival before the first day', () => {
    expect(lookupSky(table, table.start)!.wheel.previous).toBe('Samhain');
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

  test('longDate adds the year', () => {
    expect(longDate('2027-02-06')).toBe('Feb 6, 2027');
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

test('the Lunar New Year table never pulls in astronomy code', () => {
  const source = readFileSync(new URL('../src/lib/lunar-new-year.ts', import.meta.url), 'utf8');
  expect(source).not.toMatch(/from ['"]astronomy-engine['"]/);
  const imports = source.match(/^import .*$/gm) ?? [];
  expect(imports).toEqual([`import type { LocalDate } from './sky';`]);
});
