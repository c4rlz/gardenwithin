import { afterEach, describe, expect, test, vi } from 'vitest';
import sample from '../src/content/app-quiz.json';
import { APP_QUIZ_URL, appQuizSchema, loadAppQuiz } from '../src/lib/app-quiz-schema';
import { answersText, archetypeOf, MAX_WANTS, plantedOf, startHash, startLink, summaryOf, type Answers } from '../src/lib/app-quiz';
import { site } from '../src/content/site';

// The checked-in copy of the app's quiz file is the sample.
const quiz = appQuizSchema.parse(sample);
const answers = (wants: string[], gets: Record<string, string[]> = {}, write = 'one'): Answers => ({ wants, gets, write });

describe('startHash (the part of the /start link the app reads)', () => {
  test('gives the ticket’s example exactly', () => {
    expect(startHash(quiz, answers(['energy', 'create'], { energy: ['startstop'] }))).toBe('v=1&want=energy,create&gets=energy:startstop&write=one');
  });

  test('leaves out wants with no "gets in the way" answer, and gets itself when there are none', () => {
    expect(startHash(quiz, answers(['energy', 'create'], { energy: [], create: ['doubt'] }, 'few'))).toBe('v=1&want=energy,create&gets=create:doubt&write=few');
    expect(startHash(quiz, answers(['rest'], {}, 'taps'))).toBe('v=1&want=rest&write=taps');
  });

  test('keeps the order she picked, and joins several answers for one want', () => {
    const hash = startHash(quiz, answers(['create', 'energy'], { energy: ['startstop', 'notime'], create: ['begin'] }));
    expect(hash).toBe('v=1&want=create,energy&gets=create:begin,energy:startstop,energy:notime&write=one');
  });

  test('takes v from the quiz file', () => {
    expect(startHash({ ...quiz, version: 3 }, answers(['calm']))).toBe('v=3&want=calm&write=one');
  });

  test('every id in it is one the quiz file knows', () => {
    const ids = new Set(quiz.wants.map((w) => w.id));
    for (const want of ['energy', 'rest', 'calm', 'create', 'work', 'outside', 'close', 'cycle', 'know']) expect(ids).toContain(want);
    expect(quiz.writing.map((l) => l.id)).toEqual(['taps', 'one', 'few']);
    expect(MAX_WANTS).toBe(3);
  });
});

describe('startLink', () => {
  test('puts the app’s address from site.ts before /start#', () => {
    expect(startLink(site.app.url, quiz, answers(['energy']))).toBe(`${site.app.url}/start#v=1&want=energy&write=one`);
    expect(startLink('https://app.gardenwithin.ca/', quiz, answers(['energy']))).toBe('https://app.gardenwithin.ca/start#v=1&want=energy&write=one');
  });

  test('the quiz starts on the early access sign-up', () => {
    expect(site.app.open).toBe(false);
  });
});

describe('appQuizSchema', () => {
  test('accepts the checked-in file', () => {
    expect(appQuizSchema.safeParse(sample).success).toBe(true);
    expect(quiz.intro.button).toBe("I'm ready");
  });

  test('rejects an HTML page, an empty object and a want with no id', () => {
    expect(appQuizSchema.safeParse('<!doctype html><title>Sign in</title>').success).toBe(false);
    expect(appQuizSchema.safeParse({}).success).toBe(false);
    const noId = { ...sample, wants: [{ ...sample.wants[0], id: undefined }, ...sample.wants.slice(1)] };
    expect(appQuizSchema.safeParse(noId).success).toBe(false);
  });
});

describe('loadAppQuiz (the build-time fetch of the app’s file)', () => {
  afterEach(() => vi.restoreAllMocks());
  const quiet = () => vi.spyOn(console, 'warn').mockImplementation(() => {});
  const replying = (body: string, init?: ResponseInit) => async () => new Response(body, init);

  test('asks the app’s address for /onboarding/quiz.json', async () => {
    quiet();
    const urls: string[] = [];
    await loadAppQuiz(async (url) => {
      urls.push(url);
      return new Response('nope', { status: 404 });
    });
    expect(urls).toEqual([`${site.app.url}/onboarding/quiz.json`]);
    expect(APP_QUIZ_URL).toBe(urls[0]);
  });

  test('a sign-in page falls back to the checked-in copy, with one warning', async () => {
    const warn = quiet();
    const html = '<!doctype html><html><body><h1>Sign in to continue</h1></body></html>';
    expect(await loadAppQuiz(replying(html, { headers: { 'Content-Type': 'text/html' } }))).toEqual(quiz);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  test('a network error falls back', async () => {
    quiet();
    expect(
      await loadAppQuiz(async () => {
        throw new TypeError('fetch failed');
      }),
    ).toEqual(quiz);
  });

  test('JSON that isn’t a valid quiz falls back, and so does an error status', async () => {
    quiet();
    expect(await loadAppQuiz(replying(JSON.stringify({ version: 1, wants: [] })))).toEqual(quiz);
    expect(await loadAppQuiz(replying(JSON.stringify(sample), { status: 500 }))).toEqual(quiz);
  });

  test('a valid quiz is used', async () => {
    const warn = quiet();
    const live = { ...sample, intro: { ...sample.intro, title: 'A new title from the app' } };
    const loaded = await loadAppQuiz(replying(JSON.stringify(live)));
    expect(loaded.intro.title).toBe('A new title from the app');
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('summaryOf (the same words as the app’s)', () => {
  test('lists her areas in the order she picked them, then her writing', () => {
    expect(summaryOf(quiz, answers(['energy', 'create']))).toBe('Your garden: Movement, Creativity. One question each morning.');
    expect(summaryOf(quiz, answers(['rest'], {}, 'taps'))).toBe('Your garden: Body care. A few taps each day.');
  });

  test('the cycle want adds "your cycle"', () => {
    expect(summaryOf(quiz, answers(['energy', 'create', 'cycle']))).toBe('Your garden: Movement, Creativity, your cycle. One question each morning.');
  });

  test('"Knowing myself better" adds no area', () => {
    expect(summaryOf(quiz, answers(['know'], {}, 'few'))).toBe('Your garden is ready. A few questions each day.');
  });
});

describe('plantedOf', () => {
  const words = { cycle: { name: 'Your cycle', note: 'Later' }, weekly: { name: 'Each week', note: 'More' } };

  test('one line per want: each area with its first habit, the smaller one when her answers ask for it', () => {
    expect(plantedOf(quiz, answers(['energy', 'create'], { energy: ['startstop'] }), words)).toEqual([
      { name: 'Movement', note: 'A 5-minute walk' },
      { name: 'Creativity', note: 'Time to create' },
    ]);
  });

  test('her cycle and a fuller weekly look-back use the given words', () => {
    expect(plantedOf(quiz, answers(['cycle', 'know']), words)).toEqual([words.cycle, words.weekly]);
  });
});

describe('answersText (her answers, sent with an early access sign-up)', () => {
  test('lists her wants, what gets in the way, and how much she writes, in plain words', () => {
    const quiz = appQuizSchema.parse(sample);
    const [first, second] = quiz.wants;
    const get = first!.gets[0]!;
    const answers: Answers = { wants: [first!.id, second!.id], gets: { [first!.id]: [get.id] }, write: quiz.writing[0]!.id };
    const text = answersText(quiz, answers, 'https://app.test');
    expect(text).toContain(first!.label);
    expect(text).toContain(second!.label);
    expect(text).toContain(get.label);
    expect(text).toContain(quiz.writing[0]!.label);
    // The link Carly can send her once there's a spot, so her garden starts from these answers.
    expect(text).toContain(startLink('https://app.test', quiz, answers));
  });

  test('with nothing picked, says so', () => {
    const quiz = appQuizSchema.parse(sample);
    expect(answersText(quiz, { wants: [], gets: {}, write: 'one' }, 'https://app.test')).toBe('No answers picked.');
  });
});

describe('archetypeOf (her quiz result as an archetype, the same rule as the app)', () => {
  const quiz = appQuizSchema.parse(sample);
  const pick = (wants: string[], gets: Record<string, string[]> = {}): Answers => ({ wants, gets, write: 'one' });

  test('her first pick is her archetype, with its line', () => {
    const r = archetypeOf(quiz, pick(['energy']));
    expect(r?.title).toBe("You're growing a Wild One's garden");
    expect(r?.line).toBe(quiz.wants.find((w) => w.id === 'energy')!.archetype.line);
    expect(r?.with).toBeUndefined();
  });

  test('her other picks add a note, in order', () => {
    expect(archetypeOf(quiz, pick(['energy', 'outside']))?.with).toBe('with a little of the Wanderer');
    expect(archetypeOf(quiz, pick(['energy', 'outside', 'cycle']))?.with).toBe('with a little of the Wanderer and the Moon Keeper');
  });

  test('"an" before a vowel, and never "a The"', () => {
    for (const want of quiz.wants) expect(archetypeOf(quiz, pick([want.id]))?.title).not.toMatch(/\ba The\b|\ban? the\b/i);
    expect(archetypeOf(quiz, pick(['outside']))?.title).toBe("You're growing a Wanderer's garden");
  });

  test('the gentle line only when what gets in the way makes her habits smaller', () => {
    const energy = quiz.wants.find((w) => w.id === 'energy')!;
    const smaller = energy.gets.find((g) => (g.adjust.habits?.length ?? 0) > 0)!;
    expect(archetypeOf(quiz, pick(['energy'], { energy: [smaller.id] }))?.gentle).toBe(quiz.archetypeWords.gentle);
    expect(archetypeOf(quiz, pick(['energy']))?.gentle).toBeUndefined();
  });

  test('nothing picked, no archetype', () => {
    expect(archetypeOf(quiz, pick([]))).toBeUndefined();
  });
});
