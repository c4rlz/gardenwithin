import { z } from 'astro/zod';
import { emptyToUndefined } from './post-schema';
import { SIGNS } from './sky';
import { PHASES } from './sky-table';

// The schema for src/content/questions.json. Build time only (it pulls in astronomy-engine via
// sky-table), so the browser gets the parsed list and ./questions.ts instead.

/** Keep in step with the Phase select in .pages.yml. */
export const QUESTION_PHASES = ['Any', ...PHASES] as const;
/** Keep in step with the Sign select in .pages.yml. */
export const QUESTION_SIGNS = ['Any', ...SIGNS] as const;

/** A phase or sign cleared in Pages CMS counts as "Any". */
export const questionsSchema = z.array(
  z.object({
    question: z.string().trim().min(1),
    phase: z.preprocess(emptyToUndefined, z.enum(QUESTION_PHASES).default('Any')),
    sign: z.preprocess(emptyToUndefined, z.enum(QUESTION_SIGNS).default('Any')),
  }),
);
