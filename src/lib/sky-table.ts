// Builds the sky table the home page embeds. Build time only: this is where astronomy-engine runs,
// so nothing the browser loads may import this file.

import * as Astronomy from 'astronomy-engine';
import { SIGNS, newMoonsBetween, skyFor, turningPointsBetween, type LocalDate, type MoonPhaseName } from './sky';
import type { SkyTable } from './today';

const DAY_MS = 86_400_000;
export const PHASES: MoonPhaseName[] = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
/** Events run this far past the end, so the last days in the table still have a "next" one. */
const LOOKAHEAD_DAYS = 45;
/** Festivals run further both ways: they can be about 47 days apart, and the first day needs the one before it. */
const WHEEL_MARGIN_DAYS = 60;
/** The app's names for the solstices and equinoxes; the cross-quarter days keep theirs. */
export const WHEEL_NAMES: Record<string, string> = {
  'Spring equinox': 'Ostara',
  'Summer solstice': 'Litha',
  'Autumn equinox': 'Mabon',
  'Winter solstice': 'Yule',
};

function localDateIn(instant: Date, timeZone: string): LocalDate {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

function addDays(date: LocalDate, days: number): LocalDate {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Today's date in `timeZone`. */
export function todayIn(timeZone: string, now = new Date()): LocalDate {
  return localDateIn(now, timeZone);
}

/** The moon phase and sign for each day from `start` through two years on, plus full moons, new moons, sun sign changes and festivals. */
export function buildSkyTable(start: LocalDate, timeZone = 'America/Vancouver'): SkyTable {
  const [y, m, d] = start.split('-').map(Number);
  const end = new Date(Date.UTC(y! + 2, m! - 1, d!)).toISOString().slice(0, 10);
  const until = addDays(end, LOOKAHEAD_DAYS);

  const moon: [number, number][] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const sky = skyFor(date, timeZone);
    moon.push([PHASES.indexOf(sky.moonPhase), SIGNS.indexOf(sky.moonSign)]);
  }

  const newMoons = newMoonsBetween(start, until, timeZone).filter((date) => date >= start);

  // Full moons, found the way newMoonsBetween finds new moons.
  const fullMoons: LocalDate[] = [];
  for (let t = new Date(Date.parse(start) - DAY_MS); ; ) {
    const hit = Astronomy.SearchMoonPhase(180, t, 40);
    if (!hit) break;
    const local = localDateIn(hit.date, timeZone);
    if (local > until) break;
    if (local >= start && !fullMoons.includes(local)) fullMoons.push(local);
    t = new Date(hit.date.getTime() + DAY_MS);
  }

  // Sun sign changes, from a little over a month early so the first day has a sign.
  const changes: SkyTable['sunSigns'] = [];
  for (let t = new Date(Date.parse(start) - 35 * DAY_MS); ; ) {
    const sign = (Math.floor(Astronomy.SunPosition(t).elon / 30) + 1) % 12;
    const hit = Astronomy.SearchSunLongitude(sign * 30, t, 40);
    if (!hit) break;
    const local = localDateIn(hit.date, timeZone);
    if (local > until) break;
    changes.push({ date: local, sign });
    t = new Date(hit.date.getTime() + DAY_MS);
  }
  const first = changes.findLastIndex((c) => c.date <= start);
  const sunSigns = changes.slice(Math.max(first, 0));

  const wheel = turningPointsBetween(addDays(start, -WHEEL_MARGIN_DAYS), addDays(end, WHEEL_MARGIN_DAYS), timeZone)
    .map((e) => ({ date: e.date, name: WHEEL_NAMES[e.name] ?? e.name }));

  return { start, end, phases: PHASES, signs: [...SIGNS], moon, fullMoons, newMoons, sunSigns, wheel };
}
