// Looks up the reader's day in the sky table built by sky-table.ts. Runs in the browser, so it must
// never import a value from ./sky or astronomy-engine (types only), or the astronomy code ships too.
// ./lunar-new-year is plain data, so it's safe to import.

import type { LocalDate, MoonPhaseName, Sign } from './sky';
import { LUNAR_NEW_YEARS } from './lunar-new-year';

/** The sky from `start` through `end`, worked out at build time. */
export interface SkyTable {
  start: LocalDate;
  end: LocalDate;
  phases: MoonPhaseName[];
  signs: Sign[];
  /** One [phase index, sign index] pair per day; index 0 is `start`. */
  moon: [number, number][];
  fullMoons: LocalDate[];
  newMoons: LocalDate[];
  /** Each day the sun moves into a sign, starting with the last change on or before `start`. */
  sunSigns: { date: LocalDate; sign: number }[];
  /** Each festival on the wheel of the year, from a little before `start` to a little after `end`. */
  wheel: { date: LocalDate; name: string }[];
}

export interface ChineseYear { element: string; animal: string }

export interface SkyToday {
  date: LocalDate;
  moon: { phase: MoonPhaseName; sign: Sign; next: { kind: 'Full moon' | 'New moon'; date: LocalDate } };
  sun: { sign: Sign; next: { sign: Sign; date: LocalDate } };
  /** `today` is the festival falling today, if any; the day after, it becomes `previous`. */
  wheel: { previous: string; today: string | null; next: { name: string; date: LocalDate } };
  /** Null once the Lunar New Year table runs out, which hides just that card. */
  chinese: (ChineseYear & { next: ChineseYear & { date: LocalDate } }) | null;
}

const DAY_MS = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The sky on `date`, or null if the table doesn't cover it. */
export function lookupSky(table: SkyTable, date: LocalDate): SkyToday | null {
  if (date < table.start || date > table.end) return null;
  const day = table.moon[Math.round((Date.parse(date) - Date.parse(table.start)) / DAY_MS)];
  if (!day) return null;
  const [phase, sign] = day;

  // A full or new moon today is still the next one; a sign change today has already begun.
  const full = table.fullMoons.find((d) => d >= date);
  const fresh = table.newMoons.find((d) => d >= date);
  const nextMoon = full && (!fresh || full <= fresh) ? { kind: 'Full moon' as const, date: full } : fresh ? { kind: 'New moon' as const, date: fresh } : null;

  const current = table.sunSigns.filter((s) => s.date <= date).at(-1);
  const nextSun = table.sunSigns.find((s) => s.date > date);
  const previousFestival = table.wheel.filter((f) => f.date < date).at(-1);
  const festivalToday = table.wheel.find((f) => f.date === date);
  const nextFestival = table.wheel.find((f) => f.date > date);
  if (!nextMoon || !current || !nextSun || !previousFestival || !nextFestival) return null;

  // A Lunar New Year today has already begun.
  const year = LUNAR_NEW_YEARS.filter((y) => y.date <= date).at(-1);
  const nextYear = LUNAR_NEW_YEARS.find((y) => y.date > date);

  return {
    date,
    moon: { phase: table.phases[phase]!, sign: table.signs[sign]!, next: nextMoon },
    sun: { sign: table.signs[current.sign]!, next: { sign: table.signs[nextSun.sign]!, date: nextSun.date } },
    wheel: { previous: previousFestival.name, today: festivalToday?.name ?? null, next: nextFestival },
    chinese: year && nextYear ? { element: year.element, animal: year.animal, next: nextYear } : null,
  };
}

/** "2026-12-23" → "Dec 23". Works on the string, since new Date('YYYY-MM-DD') is UTC and can land on the day before. */
export function shortDate(date: LocalDate): string {
  const [, month, day] = date.split('-');
  return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
}

/** "2027-02-06" → "Feb 6, 2027", read from the string like shortDate. */
export function longDate(date: LocalDate): string {
  return `${shortDate(date)}, ${date.slice(0, 4)}`;
}

/** The reader's own calendar date. */
export function localDate(now: Date): LocalDate {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "today", "tomorrow" or "on Dec 23". */
function when(date: LocalDate, today: LocalDate): string {
  const days = Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `on ${shortDate(date)}`;
}

/** "Yule is 9 days away.", "Yule is tomorrow." or "Today is Yule." */
function daysAway(name: string, date: LocalDate, today: LocalDate): string {
  const days = Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS);
  if (days === 0) return `Today is ${name}.`;
  if (days === 1) return `${name} is tomorrow.`;
  return `${name} is ${days} days away.`;
}

type Words = { title: string; line: string };

/** The words on the cards. A card missing here stays hidden. */
export function skyLines(sky: SkyToday): Record<'moon' | 'year' | 'wheel', Words> & { chinese?: Words } {
  const { moon, sun, wheel, chinese, date } = sky;
  return {
    moon: { title: `${moon.phase} in ${moon.sign}`, line: `${moon.next.kind} ${when(moon.next.date, date)}.` },
    year: { title: `${sun.sign} season`, line: `${sun.next.sign} season begins ${when(sun.next.date, date).replace(/^on /, '')}.` },
    wheel: {
      title: wheel.today ? `Today is ${wheel.today}` : `Between ${wheel.previous} and ${wheel.next.name}`,
      line: daysAway(wheel.next.name, wheel.next.date, date),
    },
    ...(chinese && {
      chinese: {
        title: `Year of the ${chinese.element} ${chinese.animal}`,
        line: `Until ${longDate(chinese.next.date)}, when the ${chinese.next.element} ${chinese.next.animal} begins.`,
      },
    }),
  };
}
