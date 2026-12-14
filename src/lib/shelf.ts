// The shelf on /tools: one card per sheet or template, listed in site.tools.shelf.

/** Cover images a ready card can use. tools.astro maps each key to a file in src/assets. */
export type ShelfImage = 'garden-within-template';

export type ShelfItem =
  | {
      status: 'ready';
      kind: string;
      title: string;
      description: string;
      image: ShelfImage;
      /** Describes the cover image for screen readers. */
      alt: string;
      price: string;
      button: string;
      href: string;
    }
  | { status: 'seedling'; kind: string; title: string; description: string };

/** What a card's footer row shows: a price and a button when it's ready, a chip while it's growing. */
export type CardParts = { chip: 'Seedling' } | { price: string; button: { label: string; href: string } };

export function cardParts(item: ShelfItem): CardParts {
  if (item.status === 'seedling') return { chip: 'Seedling' };
  return { price: item.price, button: { label: item.button, href: item.href } };
}

/** As many columns as there are items, up to three, so a short shelf leaves no empty column. */
export function shelfColumns(count: number): number {
  return Math.min(Math.max(count, 1), 3);
}
