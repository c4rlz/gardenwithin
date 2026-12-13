// Lunar New Year dates, each with the element and animal of the year it begins. Data only: the
// browser loads this, so it must never import a value from ./sky or astronomy-engine (types only).
//
// Calendar dates in China time (UTC+8), as published by the Hong Kong Observatory and Purple Mountain
// Observatory. 2034 begins Feb 19, not Jan 20: 2033 has a leap eleventh month (the "2033 problem").
// Extend this before 2035; a test fails once it covers less than three years past today.

import type { LocalDate } from './sky';

export const LUNAR_NEW_YEARS: { date: LocalDate; element: string; animal: string }[] = [
  { date: '2026-02-17', element: 'Fire', animal: 'Horse' },
  { date: '2027-02-06', element: 'Fire', animal: 'Goat' },
  { date: '2028-01-26', element: 'Earth', animal: 'Monkey' },
  { date: '2029-02-13', element: 'Earth', animal: 'Rooster' },
  { date: '2030-02-03', element: 'Metal', animal: 'Dog' },
  { date: '2031-01-23', element: 'Metal', animal: 'Pig' },
  { date: '2032-02-11', element: 'Water', animal: 'Rat' },
  { date: '2033-01-31', element: 'Water', animal: 'Ox' },
  { date: '2034-02-19', element: 'Wood', animal: 'Tiger' },
  { date: '2035-02-08', element: 'Wood', animal: 'Rabbit' },
];
