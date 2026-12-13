// Copied from the Garden Within app (src/sky/sky.ts) so the site and the app agree on the sky.

import * as Astronomy from 'astronomy-engine';
/** A calendar date as YYYY-MM-DD. */
export type LocalDate = string;

export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const;
export type Sign = (typeof SIGNS)[number];

export type MoonPhaseName =
  | 'New moon' | 'Waxing crescent' | 'First quarter' | 'Waxing gibbous'
  | 'Full moon' | 'Waning gibbous' | 'Last quarter' | 'Waning crescent';

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface TurningPoint { name: string; date: LocalDate; daysAway: number }

export interface Sky {
  moonPhase: MoonPhaseName;
  moonSign: Sign;
  season: Season;
  nextTurningPoint: TurningPoint;
}

const DAY_MS = 86_400_000;

function localDateIn(instant: Date, timeZone: string): LocalDate {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

/** The UTC instant of local noon on `date` in `timeZone`. */
function localNoon(date: LocalDate, timeZone: string): Date {
  const guess = new Date(`${date}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23', minute: 'numeric' }).formatToParts(guess);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  let offsetMin = (h - 12) * 60 + m;
  if (offsetMin > 720) offsetMin -= 1440;
  if (offsetMin < -720) offsetMin += 1440;
  return new Date(guess.getTime() - offsetMin * 60_000);
}

function phaseName(angle: number): MoonPhaseName {
  const near = (target: number) => Math.min(Math.abs(angle - target), 360 - Math.abs(angle - target)) <= 12;
  if (near(0)) return 'New moon';
  if (near(90)) return 'First quarter';
  if (near(180)) return 'Full moon';
  if (near(270)) return 'Last quarter';
  if (angle < 90) return 'Waxing crescent';
  if (angle < 180) return 'Waxing gibbous';
  if (angle < 270) return 'Waning gibbous';
  return 'Waning crescent';
}

interface SkyEvent { name: string; instant: Date; season?: Season }

function eventsForYear(year: number): SkyEvent[] {
  const s = Astronomy.Seasons(year);
  const out: SkyEvent[] = [
    { name: 'Spring equinox', instant: s.mar_equinox.date, season: 'Spring' },
    { name: 'Summer solstice', instant: s.jun_solstice.date, season: 'Summer' },
    { name: 'Autumn equinox', instant: s.sep_equinox.date, season: 'Autumn' },
    { name: 'Winter solstice', instant: s.dec_solstice.date, season: 'Winter' },
  ];
  const start = new Date(Date.UTC(year, 0, 1));
  const crossQuarters: Array<[string, number]> = [['Imbolc', 315], ['Beltane', 45], ['Lughnasadh', 135], ['Samhain', 225]];
  for (const [name, lon] of crossQuarters) {
    const t = Astronomy.SearchSunLongitude(lon, start, 366);
    if (t) out.push({ name, instant: t.date });
  }
  return out;
}

export function skyFor(date: LocalDate, timeZone: string): Sky {
  const noon = localNoon(date, timeZone);
  const angle = Astronomy.MoonPhase(noon);
  const lon = Astronomy.EclipticGeoMoon(noon).lon;
  const moonSign = SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)] ?? 'Aries';

  const year = Number(date.slice(0, 4));
  const events = [year - 1, year, year + 1]
    .flatMap(eventsForYear)
    .map((e) => ({ ...e, local: localDateIn(e.instant, timeZone) }))
    .sort((a, b) => a.instant.getTime() - b.instant.getTime());

  const past = events.filter((e) => e.season && e.local <= date);
  const season = past[past.length - 1]?.season ?? 'Winter';
  const next = events.find((e) => e.local >= date);
  const nextTurningPoint: TurningPoint = next
    ? { name: next.name, date: next.local, daysAway: Math.round((Date.parse(next.local) - Date.parse(date)) / DAY_MS) }
    : { name: '', date, daysAway: 0 };

  return { moonPhase: phaseName(angle), moonSign, season, nextTurningPoint };
}

/** Just the moon phase name for a day — cheap enough to run for every day across years. */
export function moonPhaseOn(date: LocalDate, timeZone: string): MoonPhaseName {
  return phaseName(Astronomy.MoonPhase(localNoon(date, timeZone)));
}

/** The (northern) season on a day, from the sun's tropical longitude at local noon. */
export function seasonOn(date: LocalDate, timeZone: string): Season {
  const lon = Astronomy.SunPosition(localNoon(date, timeZone)).elon;
  if (lon < 90) return 'Spring';
  if (lon < 180) return 'Summer';
  if (lon < 270) return 'Autumn';
  return 'Winter';
}

/** Solstices, equinoxes and cross-quarter days falling between two local dates (inclusive), in order. */
export function turningPointsBetween(from: LocalDate, to: LocalDate, timeZone: string): { name: string; date: LocalDate }[] {
  const years: number[] = [];
  for (let y = Number(from.slice(0, 4)); y <= Number(to.slice(0, 4)); y++) years.push(y);
  return years
    .flatMap(eventsForYear)
    .sort((a, b) => a.instant.getTime() - b.instant.getTime())
    .map((e) => ({ name: e.name, date: localDateIn(e.instant, timeZone) }))
    .filter((e) => e.date >= from && e.date <= to);
}

/** Local dates of every new moon from about a month before `from` through `to`. */
export function newMoonsBetween(from: LocalDate, to: LocalDate, timeZone: string): LocalDate[] {
  const out: LocalDate[] = [];
  let t = new Date(Date.parse(`${from}T00:00:00Z`) - 32 * DAY_MS);
  const end = Date.parse(`${to}T23:59:59Z`) + DAY_MS;
  while (t.getTime() <= end) {
    const hit = Astronomy.SearchMoonPhase(0, t, 40);
    if (!hit) break;
    const local = localDateIn(hit.date, timeZone);
    if (local <= to && !out.includes(local)) out.push(local);
    t = new Date(hit.date.getTime() + DAY_MS);
  }
  return out;
}
