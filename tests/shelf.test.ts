import { describe, expect, test } from 'vitest';
import { cardParts, shelfColumns, type ShelfItem } from '../src/lib/shelf';
import { site } from '../src/content/site';

const ready: ShelfItem = {
  status: 'ready',
  kind: 'Notion template',
  title: 'Moon journal',
  description: 'Prompts for each phase.',
  image: 'garden-within-template',
  alt: 'A moon journal',
  price: '$12',
  button: 'Buy it',
  href: 'https://example.com/moon',
};
const seedling: ShelfItem = { status: 'seedling', kind: 'Reflection sheets', title: 'Cycle map', description: 'Four seasons.' };

describe('cardParts (what a shelf card shows in its footer)', () => {
  test('a ready item shows its price and a button to its page, and no chip', () => {
    expect(cardParts(ready)).toEqual({ price: '$12', button: { label: 'Buy it', href: 'https://example.com/moon' } });
  });

  test('a seedling shows the Seedling chip and no button', () => {
    expect(cardParts(seedling)).toEqual({ chip: 'Seedling' });
  });
});

describe('site.tools.shelf (the cards on /tools)', () => {
  const shelf: ShelfItem[] = site.tools.shelf;

  test('has the Notion template, free for now, as its one ready item', () => {
    const items = shelf.filter((item) => item.status === 'ready');
    expect(items).toHaveLength(1);
    expect(cardParts(items[0])).toEqual({
      price: 'Free for now',
      button: {
        label: 'Get the template',
        href: 'https://rattle-layer-d9a.notion.site/The-Garden-Within-509258cd448282cc883e816a3577324a',
      },
    });
  });

  test('has one seedling, titled More is growing', () => {
    const items = shelf.filter((item) => item.status === 'seedling');
    expect(items.map((item) => item.title)).toEqual(['More is growing']);
    expect(cardParts(items[0])).toEqual({ chip: 'Seedling' });
  });
});

describe('shelfColumns', () => {
  test('uses as many columns as there are items, up to three', () => {
    expect([1, 2, 3, 5].map(shelfColumns)).toEqual([1, 2, 3, 3]);
  });
});
