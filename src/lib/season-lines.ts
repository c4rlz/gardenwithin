import { z } from 'astro/zod';
import { SEASON_NAMES, type SeasonName } from './seasons';

// The schema for src/content/season-lines.json: a handwritten line under a season on /blog, for one
// season in one year. No astro: imports, so tests can use it. Duplicates and lines over 80
// characters are caught before the build by scripts/check-posts.mjs.

export const seasonLinesSchema = z.array(
  z.object({
    year: z.number().int(),
    season: z.enum(SEASON_NAMES),
    line: z.string().trim().min(1),
  }),
);

export type SeasonLine = z.infer<typeof seasonLinesSchema>[number];

/** The line for a season in a year. Capricorn's line shows on both of that year's pieces. */
export function seasonLine(lines: SeasonLine[], year: number, season: SeasonName): string | undefined {
  return lines.find((entry) => entry.year === year && entry.season === season)?.line;
}
