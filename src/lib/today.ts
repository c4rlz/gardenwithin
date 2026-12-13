// Looks up the reader's day in the sky table built by sky-table.ts. Runs in the browser, so it must
// never import a value from ./sky or astronomy-engine (types only), or the astronomy code ships too.

import type { LocalDate, MoonPhaseName, Sign } from './sky';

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
}

export interface SkyToday {
  date: LocalDate;
  moon: { phase: MoonPhaseName; sign: Sign; next: { kind: 'Full moon' | 'New moon'; date: LocalDate } };
  sun: { sign: Sign; next: { sign: Sign; date: LocalDate } };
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
  if (!nextMoon || !current || !nextSun) return null;

  return {
    date,
    moon: { phase: table.phases[phase]!, sign: table.signs[sign]!, next: nextMoon },
    sun: { sign: table.signs[current.sign]!, next: { sign: table.signs[nextSun.sign]!, date: nextSun.date } },
  };
}

/** "2026-12-23" → "Dec 23". Works on the string, since new Date('YYYY-MM-DD') is UTC and can land on the day before. */
export function shortDate(date: LocalDate): string {
  const [, month, day] = date.split('-');
  return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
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

/** The words on the two cards. */
export function skyLines(sky: SkyToday) {
  const { moon, sun, date } = sky;
  return {
    moon: { title: `${moon.phase} in ${moon.sign}`, line: `${moon.next.kind} ${when(moon.next.date, date)}.` },
    year: { title: `${sun.sign} season`, line: `${sun.next.sign} season begins ${when(sun.next.date, date).replace(/^on /, '')}.` },
  };
}
