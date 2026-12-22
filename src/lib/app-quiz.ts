// The app's onboarding quiz (src/content/app-quiz.json, or the app's live /onboarding/quiz.json) and the
// /start link its answers open. Runs in the browser, so like questions.ts it must never import a value
// from ./app-quiz-schema or zod (types only), or they ship too. Mirrors the garden-within-app repo's
// src/onboarding/quiz.ts, link.ts and apply.ts.

export const MAX_WANTS = 3;

export interface Habit { id: string; label: string }
export interface Area { id: string; name: string; habits: Habit[] }
export interface QuizQuestion { id: string; text: string; when: 'morning' | 'evening' }
export interface RitualQuestion { id: string; text: string }

/** What a want, or a "gets in the way" answer, sets up in the app. */
export interface Effect {
  area?: Area;
  /** Replaces the habits of the want's area. */
  habits?: Habit[];
  bodyNotes?: string[];
  questions?: QuizQuestion[];
  allWeekly?: boolean;
  cycle?: boolean;
  blossom?: string;
}

export interface GetsInTheWay { id: string; label: string; adjust: Effect }
export interface Archetype { name: string; line: string }
export interface Want { id: string; label: string; sets: Effect; gets: GetsInTheWay[]; archetype: Archetype }
export interface WritingLevel { id: string; label: string; count: number }
export interface QuizIntro { label: string; title: string; lines: string[]; tips: string[]; button: string }

export interface Quiz {
  /** The app bumps it when ids are added; links carry it as `v`. */
  version: number;
  intro: QuizIntro;
  wants: Want[];
  /** The words around her archetype: `{name}` and `{names}` are filled in. */
  archetypeWords: { title: string; with: string; gentle: string };
  writing: WritingLevel[];
  base: {
    bodyNotes: string[];
    back: RitualQuestion[];
    ahead: RitualQuestion[];
    moreBack: RitualQuestion[];
    moreAhead: RitualQuestion[];
    questions: QuizQuestion[];
    ratings: [string, string, string];
    shapeRatings: [string, string, string];
  };
}

export interface Answers {
  /** Want ids, in the order she picked them. */
  wants: string[];
  /** Want id → her "gets in the way" answer ids. */
  gets: Record<string, string[]>;
  /** Writing level id. */
  write: string;
}

/**
 * The part of the app's /start link after `#`, which the app's answersFromLink reads:
 * `v=1&want=energy,create&gets=energy:startstop,energy:notime&write=one`. Wants with no
 * "gets in the way" answer are left out of `gets`, and `gets` is left out when there are none.
 */
export function startHash(quiz: Quiz, answers: Answers): string {
  const gets = answers.wants.flatMap((want) => (answers.gets[want] ?? []).map((get) => `${want}:${get}`));
  const parts = [`v=${quiz.version}`, `want=${answers.wants.join(',')}`];
  if (gets.length) parts.push(`gets=${gets.join(',')}`);
  parts.push(`write=${answers.write}`);
  return parts.join('&');
}

/** The link that opens the app with her garden set up. */
export function startLink(appUrl: string, quiz: Quiz, answers: Answers): string {
  return `${appUrl.replace(/\/$/, '')}/start#${startHash(quiz, answers)}`;
}

// Copied from the app's apply.ts, so the site's summary reads like the app's.
const WRITING: Record<string, string> = {
  taps: 'A few taps each day.',
  one: 'One question each morning.',
  few: 'A few questions each day.',
};

interface Grown {
  want: Want;
  /** The area the want adds, with its habits after her "gets in the way" answers. */
  area?: Area;
  cycle: boolean;
  allWeekly: boolean;
}

/** What each of her wants grows, in the order she picked them. Same rules as the app's setupFrom. */
function grownFrom(quiz: Quiz, answers: Answers): Grown[] {
  return answers.wants.flatMap((id) => {
    const want = quiz.wants.find((w) => w.id === id);
    if (!want) return [];
    const effects = [want.sets, ...(answers.gets[id] ?? []).flatMap((g) => want.gets.find((x) => x.id === g)?.adjust ?? [])];
    const grown: Grown = { want, cycle: false, allWeekly: false };
    for (const e of effects) {
      if (e.area) grown.area = { ...e.area, habits: [...e.area.habits] };
      if (e.habits && grown.area) grown.area.habits = [...e.habits];
      if (e.cycle) grown.cycle = true;
      if (e.allWeekly) grown.allWeekly = true;
    }
    return [grown];
  });
}

/**
 * One line about her garden, the same as the app's summaryOf before she answers about her cycle:
 * "Your garden: Movement, Creativity, your cycle. One question each morning."
 */
export function summaryOf(quiz: Quiz, answers: Answers): string {
  const grown = grownFrom(quiz, answers);
  const parts = grown.flatMap((g) => (g.area ? [g.area.name] : []));
  if (grown.some((g) => g.cycle)) parts.push('your cycle');
  const start = parts.length ? `Your garden: ${parts.join(', ')}.` : 'Your garden is ready.';
  const writing = WRITING[answers.write];
  return writing ? `${start} ${writing}` : start;
}

export interface Planted { name: string; note: string }

/**
 * What each of her wants plants, one line each: an area with its first habit (the smaller one
 * when her "gets in the way" answers ask for it), or the given words for her cycle or a fuller
 * weekly look-back.
 */
export function plantedOf(quiz: Quiz, answers: Answers, words: { cycle: Planted; weekly: Planted }): Planted[] {
  return grownFrom(quiz, answers).flatMap((g): Planted[] => {
    if (g.area) return [{ name: g.area.name, note: g.area.habits[0]?.label ?? '' }];
    if (g.cycle) return [words.cycle];
    if (g.allWeekly) return [words.weekly];
    return [];
  });
}

/**
 * Her answers in plain words, sent with an early access sign-up so Carly knows what she's growing toward, plus
 * the /start link Carly can send her once there's a spot, so her garden starts from these answers.
 */
export function answersText(quiz: Quiz, answers: Answers, appUrl: string): string {
  if (answers.wants.length === 0) return 'No answers picked.';
  const lines = answers.wants.flatMap((id) => {
    const want = quiz.wants.find((w) => w.id === id);
    if (!want) return [];
    const gets = (answers.gets[id] ?? []).flatMap((g) => want.gets.find((x) => x.id === g)?.label ?? []);
    return [gets.length ? `${want.label} (in the way: ${gets.join(', ')})` : want.label];
  });
  const writing = quiz.writing.find((w) => w.id === answers.write)?.label;
  if (writing) lines.push(`Writing: ${writing}`);
  lines.push(`Her garden link: ${startLink(appUrl, quiz, answers)}`);
  return lines.join('\n');
}

/** Her quiz result as an archetype: the same rule as the app's `archetypeOf` (src/onboarding/apply.ts). */
export interface ArchetypeResult { name: string; title: string; line: string; with?: string; gentle?: string }

/** "The Wild One" → "a Wild One", "The Elder" → "an Elder". */
const articled = (name: string) => {
  const rest = name.replace(/^The /, '');
  return `${/^[aeiou]/i.test(rest) ? 'an' : 'a'} ${rest}`;
};
const lowerThe = (name: string) => name.replace(/^The /, 'the ');
const listOf = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

export function archetypeOf(quiz: Quiz, answers: Answers): ArchetypeResult | undefined {
  const picked = answers.wants.flatMap((id) => quiz.wants.filter((w) => w.id === id));
  const [first, ...others] = picked;
  if (!first) return undefined;
  const words = quiz.archetypeWords;
  const result: ArchetypeResult = { name: first.archetype.name, title: words.title.replace('{name}', articled(first.archetype.name)), line: first.archetype.line };
  if (others.length) result.with = words.with.replace('{names}', listOf(others.map((w) => lowerThe(w.archetype.name))));
  const gets = answers.gets[first.id] ?? [];
  if (first.gets.some((g) => gets.includes(g.id) && (g.adjust.habits?.length ?? 0) > 0)) result.gentle = words.gentle;
  return result;
}
