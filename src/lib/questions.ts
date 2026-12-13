// Picks the question to sit with for the reader's day. Runs in the browser, so like today.ts it must
// never import a value from ./sky, ./question-schema or zod (types only), or they ship too.

import type { LocalDate, MoonPhaseName, Sign } from './sky';

export interface Question {
  question: string;
  phase: MoonPhaseName | 'Any';
  sign: Sign | 'Any';
}

const DAY_MS = 86_400_000;

/**
 * Questions for both today's phase and sign win; then those for just the phase or just the sign
 * (one pool); then the "Any" ones. Within the pool, the day number rotates through it, so
 * consecutive days differ. Null when nothing qualifies.
 */
export function pickQuestion(questions: Question[], phase: MoonPhaseName, sign: Sign, date: LocalDate): string | null {
  const both = questions.filter((q) => q.phase === phase && q.sign === sign);
  const either = questions.filter((q) => (q.phase === phase && q.sign === 'Any') || (q.phase === 'Any' && q.sign === sign));
  const any = questions.filter((q) => q.phase === 'Any' && q.sign === 'Any');
  const pool = [both, either, any].find((p) => p.length > 0);
  if (!pool) return null;
  return pool[Math.round(Date.parse(date) / DAY_MS) % pool.length]!.question;
}
