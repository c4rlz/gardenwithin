import { z } from 'astro/zod';
import checkedIn from '../content/app-quiz.json';
import { site } from '../content/site';
import type { Quiz } from './app-quiz';

// The schema for the app's quiz file, and where the site gets it. Build time only, so the browser gets
// the parsed quiz and ./app-quiz.ts instead.

const habit = z.object({ id: z.string().min(1), label: z.string().min(1) });
const area = z.object({ id: z.string().min(1), name: z.string().min(1), habits: z.array(habit) });
const question = z.object({ id: z.string().min(1), text: z.string().min(1), when: z.enum(['morning', 'evening']) });
const ritualQuestion = z.object({ id: z.string().min(1), text: z.string().min(1) });
const effect = z.object({
  area: area.optional(),
  habits: z.array(habit).optional(),
  bodyNotes: z.array(z.string()).optional(),
  questions: z.array(question).optional(),
  allWeekly: z.boolean().optional(),
  cycle: z.boolean().optional(),
  blossom: z.string().optional(),
});
const three = z.tuple([z.string(), z.string(), z.string()]);

export const appQuizSchema: z.ZodType<Quiz> = z.object({
  version: z.number().int().positive(),
  intro: z.object({
    label: z.string().min(1),
    title: z.string().min(1),
    lines: z.array(z.string()),
    tips: z.array(z.string()),
    button: z.string().min(1),
  }),
  wants: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        sets: effect,
        gets: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), adjust: effect })),
        archetype: z.object({ name: z.string().min(1), line: z.string().min(1) }),
      }),
    )
    .min(1),
  archetypeWords: z.object({ title: z.string().min(1), with: z.string().min(1), gentle: z.string().min(1) }),
  writing: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), count: z.number().int().min(0) })).min(1),
  base: z.object({
    bodyNotes: z.array(z.string()),
    back: z.array(ritualQuestion),
    ahead: z.array(ritualQuestion),
    moreBack: z.array(ritualQuestion),
    moreAhead: z.array(ritualQuestion),
    questions: z.array(question),
    ratings: three,
    shapeRatings: three,
  }),
});

export const APP_QUIZ_URL = `${site.app.url}/onboarding/quiz.json`;
const TIMEOUT_MS = 5000;

type Fetcher = (url: string, init: RequestInit) => Promise<Response>;

/**
 * The app's live quiz file when it answers with valid quiz JSON, otherwise the checked-in copy.
 * Never throws: while the app is behind a sign-in, the reply is a sign-in page, which counts as a failure.
 */
export async function loadAppQuiz(fetcher: Fetcher = fetch): Promise<Quiz> {
  let reason: string;
  try {
    const response = await fetcher(APP_QUIZ_URL, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) {
      const parsed = appQuizSchema.safeParse(JSON.parse(await response.text()));
      if (parsed.success) return parsed.data;
      reason = 'it isn’t a valid quiz';
    } else {
      reason = `HTTP ${response.status}`;
    }
  } catch (error) {
    reason = error instanceof Error ? error.message : String(error);
  }
  console.warn(`App quiz: using src/content/app-quiz.json, as ${APP_QUIZ_URL} didn’t work (${reason}).`);
  return appQuizSchema.parse(checkedIn);
}

let cached: Promise<Quiz> | undefined;

/** loadAppQuiz, once per build (or dev server), so pages don't refetch on every render. */
export function appQuiz(): Promise<Quiz> {
  cached ??= loadAppQuiz();
  return cached;
}
