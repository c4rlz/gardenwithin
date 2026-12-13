// Zodiac seasons for the Field Notes scrapbook, from fixed calendar dates (not astronomy-engine).
// No astro: imports, so tests can use it.

/** The 12 seasons in calendar order, Capricorn first. Months are 1–12; both ends are inclusive. */
export const SEASONS = [
  { name: 'Capricorn', start: [12, 22], end: [1, 19] },
  { name: 'Aquarius', start: [1, 20], end: [2, 18] },
  { name: 'Pisces', start: [2, 19], end: [3, 20] },
  { name: 'Aries', start: [3, 21], end: [4, 19] },
  { name: 'Taurus', start: [4, 20], end: [5, 20] },
  { name: 'Gemini', start: [5, 21], end: [6, 20] },
  { name: 'Cancer', start: [6, 21], end: [7, 22] },
  { name: 'Leo', start: [7, 23], end: [8, 22] },
  { name: 'Virgo', start: [8, 23], end: [9, 21] },
  { name: 'Libra', start: [9, 22], end: [10, 22] },
  { name: 'Scorpio', start: [10, 23], end: [11, 21] },
  { name: 'Sagittarius', start: [11, 22], end: [12, 21] },
] as const;

export type SeasonName = (typeof SEASONS)[number]['name'];

/** Keep in step with the Season select in .pages.yml. */
export const SEASON_NAMES = SEASONS.map((s) => s.name) as [SeasonName, ...SeasonName[]];

/** Capricorn spans New Year, so each year has two pieces of it: Jan 1–19 and Dec 22–31. */
export type Part = 'jan' | 'dec';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The season a date falls in, reading the calendar day in UTC as formatDate does. */
export function seasonOf(date: Date): SeasonName {
  const day = (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  const season = SEASONS.find(({ name, start, end }) => name !== 'Capricorn' && day >= start[0] * 100 + start[1] && day <= end[0] * 100 + end[1]);
  return season?.name ?? 'Capricorn';
}

function capricornPart(date: Date): Part {
  return date.getUTCMonth() === 0 ? 'jan' : 'dec';
}

/** "Sep 22 – Oct 22"; Capricorn's pieces are "Jan 1 – 19" and "Dec 22 – 31". */
export function seasonRange(name: SeasonName, part?: Part) {
  if (part === 'jan') return 'Jan 1 – 19';
  if (part === 'dec') return 'Dec 22 – 31';
  const { start, end } = SEASONS.find((s) => s.name === name)!;
  return `${MONTHS[start[0] - 1]} ${start[1]} – ${MONTHS[end[0] - 1]} ${end[1]}`;
}

/** The section's id: "libra", "capricorn-december", and "libra-2025" in older years. */
export function seasonId(name: SeasonName, part?: Part, year?: number) {
  return [name.toLowerCase(), part === 'dec' && 'december', year].filter(Boolean).join('-');
}

/** "1 note", "9 notes". */
export function notesCount(n: number) {
  return `${n} ${n === 1 ? 'note' : 'notes'}`;
}

/** "Gemini season", "Virgo & Leo seasons", "Virgo, Leo & Cancer seasons". */
export function restingLine(names: SeasonName[]) {
  if (names.length === 1) return `${names[0]} season`;
  return `${names.slice(0, -1).join(', ')} & ${names.at(-1)} seasons`;
}

type Dated = { data: { date: Date } };

export type Block<T extends Dated> =
  | { kind: 'season'; season: SeasonName; part?: Part; posts: T[]; shown: T[]; more: T[] }
  | { kind: 'resting'; seasons: SeasonName[] }
  | { kind: 'now-empty'; season: SeasonName; part?: Part };

/** How many polaroids a season shows before "Show N more". */
export const SHOWN = 6;

const utcDay = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day);
const dayOf = (date: Date) => utcDay(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());

/** A year's seasons newest first, with Capricorn's two pieces at the top and bottom, and their days. */
function slots(year: number): { season: SeasonName; part?: Part; from: number; to: number }[] {
  return [
    { season: 'Capricorn', part: 'dec', from: utcDay(year, 12, 22), to: utcDay(year, 12, 31) },
    ...[...SEASONS.slice(1)].reverse().map(({ name, start, end }) => ({ season: name, from: utcDay(year, start[0], start[1]), to: utcDay(year, end[0], end[1]) })),
    { season: 'Capricorn', part: 'jan', from: utcDay(year, 1, 1), to: utcDay(year, 1, 19) },
  ];
}

/**
 * One year of the scrapbook, newest first: a block per season with posts, one resting block per run
 * of empty seasons, and the current season at the top while it has no posts. Seasons before the
 * first post, and empty ones after today, are left out.
 */
export function scrapbookYear<T extends Dated>(posts: T[], year: number, today: Date): Block<T>[] {
  if (posts.length === 0) return [];
  const first = Math.min(...posts.map((post) => dayOf(post.data.date)));
  const now = dayOf(today);
  const blocks: Block<T>[] = [];
  for (const { season, part, from, to } of slots(year)) {
    if (to < first) break;
    const inSeason = posts
      .filter((post) => dayOf(post.data.date) >= from && dayOf(post.data.date) <= to)
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
    if (inSeason.length > 0) {
      blocks.push({ kind: 'season', season, part, posts: inSeason, shown: inSeason.slice(0, SHOWN), more: inSeason.slice(SHOWN) });
    } else if (from > now) {
      continue;
    } else if (now <= to) {
      blocks.push({ kind: 'now-empty', season, part });
    } else {
      const last = blocks.at(-1);
      if (last?.kind === 'resting') last.seasons.push(season);
      else blocks.push({ kind: 'resting', seasons: [season] });
    }
  }
  return blocks;
}

/** The 12 seasons of a year in calendar order, for the strip above the sections. */
export function seasonStrip<T extends Dated>(posts: T[], year: number, today: Date) {
  const inYear = posts.filter((post) => post.data.date.getUTCFullYear() === year);
  const current = today.getUTCFullYear() === year ? seasonOf(today) : undefined;
  return SEASON_NAMES.map((season) => {
    const own = inYear.filter((post) => seasonOf(post.data.date) === season);
    // Capricorn links to whichever piece has posts, December first.
    const part = season === 'Capricorn' ? (own.some((post) => capricornPart(post.data.date) === 'dec') ? 'dec' : 'jan') : undefined;
    return { season, id: seasonId(season, part), count: own.length, dots: Math.min(own.length, SHOWN), now: season === current, empty: own.length === 0 };
  });
}

/** The month and year of the oldest post: "May 2026". */
export function gardenBegan<T extends Dated>(posts: T[]) {
  const first = new Date(Math.min(...posts.map((post) => post.data.date.valueOf())));
  return first.toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** The years that have posts (UTC, so a Dec 31 late-night post stays in its year), newest first. */
export function postYears<T extends Dated>(posts: T[]) {
  return [...new Set(posts.map((post) => post.data.date.getUTCFullYear()))].sort((a, b) => b - a);
}

/**
 * What a year's page links to. `years` is newest first, from postYears. Tabs only show once posts span
 * two years; the newest year alone gets the strip; the oldest ends with "where the garden began".
 */
export function yearNav(years: number[], year: number) {
  const i = years.indexOf(year);
  const older = years[i + 1] as number | undefined;
  return {
    newest: year === years[0],
    tabs: years.length > 1 ? years : [],
    older,
    newer: years[i - 1] as number | undefined,
    began: older === undefined,
  };
}

/** /blog for the newest year, so it has one address; /blog/2025 for the rest. */
export function yearUrl(year: number, newest: boolean) {
  return newest ? '/blog' : `/blog/${year}`;
}
