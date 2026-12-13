import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import starter from '../src/content/questions.json';
import { QUESTION_PHASES, QUESTION_SIGNS, questionsSchema } from '../src/lib/question-schema';
import { pickQuestion, type Question } from '../src/lib/questions';
import { buildSkyTable } from '../src/lib/sky-table';
import { lookupSky } from '../src/lib/today';

const q = (question: string, phase: Question['phase'] = 'Any', sign: Question['sign'] = 'Any'): Question => ({ question, phase, sign });

function dayAfter(date: string): string {
  return new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);
}

function days(start: string, count: number): string[] {
  const out = [start];
  while (out.length < count) out.push(dayAfter(out.at(-1)!));
  return out;
}

describe('pickQuestion', () => {
  test('a question for both the phase and the sign wins every day', () => {
    const questions = [q('phase', 'Full moon'), q('sign', 'Any', 'Leo'), q('any'), q('both', 'Full moon', 'Leo')];
    for (const date of days('2026-12-20', 7)) {
      expect(pickQuestion(questions, 'Full moon', 'Leo', date)).toBe('both');
    }
  });

  test('otherwise, phase-only and sign-only questions share one pool', () => {
    const questions = [
      q('phase', 'Full moon'),
      q('sign', 'Any', 'Leo'),
      q('any'),
      q('other phase', 'New moon'),
      q('other sign', 'Any', 'Virgo'),
      q('both, other sign', 'Full moon', 'Aries'),
      q('both, other phase', 'New moon', 'Leo'),
    ];
    const picked = days('2026-12-20', 14).map((date) => pickQuestion(questions, 'Full moon', 'Leo', date));
    expect(new Set(picked)).toEqual(new Set(['phase', 'sign']));
    expect(new Set(picked.slice(0, 2))).toEqual(new Set(['phase', 'sign']));
  });

  test('otherwise, an "Any" question; with nothing that fits, null', () => {
    const questions = [q('any'), q('other phase', 'New moon'), q('other sign', 'Any', 'Virgo'), q('both, other', 'New moon', 'Virgo')];
    expect(pickQuestion(questions, 'Full moon', 'Leo', '2026-12-20')).toBe('any');
    expect(pickQuestion(questions.slice(1), 'Full moon', 'Leo', '2026-12-20')).toBeNull();
    expect(pickQuestion([], 'Full moon', 'Leo', '2026-12-20')).toBeNull();
  });

  test('consecutive days never repeat, across a month and a year end, and every question comes up', () => {
    const questions = [q('a'), q('b'), q('c')];
    for (const start of ['2026-12-30', '2027-01-30', '2027-02-27']) {
      const picked = days(start, 6).map((date) => pickQuestion(questions, 'Full moon', 'Leo', date));
      for (let i = 1; i < picked.length; i++) expect(picked[i]).not.toBe(picked[i - 1]);
      expect(new Set(picked.slice(0, 3))).toEqual(new Set(['a', 'b', 'c']));
    }
  });

  test('a pool of one always gives its question, and a date always gives the same answer', () => {
    for (const date of days('2026-12-30', 5)) expect(pickQuestion([q('only')], 'Full moon', 'Leo', date)).toBe('only');
    const questions = [q('a'), q('b'), q('c')];
    expect(pickQuestion(questions, 'Full moon', 'Leo', '2027-01-01')).toBe(pickQuestion(questions, 'Full moon', 'Leo', '2027-01-01'));
  });
});

describe('the starter questions', () => {
  const questions = questionsSchema.parse(starter);

  test('pass the schema, 20 of them: one per phase and one per sign', () => {
    expect(questions).toHaveLength(20);
    for (const phase of QUESTION_PHASES.slice(1)) {
      expect(questions.filter((x) => x.phase === phase && x.sign === 'Any')).toHaveLength(1);
    }
    for (const sign of QUESTION_SIGNS.slice(1)) {
      expect(questions.filter((x) => x.phase === 'Any' && x.sign === sign)).toHaveLength(1);
    }
    expect(questions[0]).toEqual({ question: 'What wants to begin in you, quietly, before anyone else can see it?', phase: 'New moon', sign: 'Any' });
  });

  test('2026-12-12, a waxing crescent in Aquarius, gets one of its two questions', () => {
    const sky = lookupSky(buildSkyTable('2026-12-12'), '2026-12-12')!;
    expect(sky.moon).toMatchObject({ phase: 'Waxing crescent', sign: 'Aquarius' });
    expect([
      'What small, hopeful step could you take this week?',
      'What part of you doesn’t fit the mould, and what if that’s the gift?',
    ]).toContain(pickQuestion(questions, sky.moon.phase, sky.moon.sign, sky.date));
  });
});

describe('questionsSchema', () => {
  test('a phase or sign cleared in Pages CMS counts as "Any"', () => {
    expect(questionsSchema.parse([{ question: 'Q?', phase: '', sign: null }])).toEqual([{ question: 'Q?', phase: 'Any', sign: 'Any' }]);
    expect(questionsSchema.parse([{ question: 'Q?' }])).toEqual([{ question: 'Q?', phase: 'Any', sign: 'Any' }]);
  });

  test('an unknown phase or sign, or an empty question, is rejected', () => {
    expect(questionsSchema.safeParse([{ question: 'Q?', phase: 'Full Moon' }]).success).toBe(false);
    expect(questionsSchema.safeParse([{ question: 'Q?', sign: 'Leo ' }]).success).toBe(false);
    expect(questionsSchema.safeParse([{ question: '  ' }]).success).toBe(false);
  });

  test('the selects in .pages.yml offer every phase and sign', () => {
    const config = readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8');
    for (const value of [...QUESTION_PHASES, ...QUESTION_SIGNS]) expect(config).toContain(`"${value}"`);
  });
});
