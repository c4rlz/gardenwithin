export type Theme = 'light' | 'dark';

/** Where the reader's choice from the header toggle is kept in localStorage. */
export const STORAGE_KEY = 'theme';

/** Each mode's --bg, for the theme-color meta. Keep in step with the palette in global.css. */
export const THEME_COLOR: Record<Theme, string> = { light: '#f8efed', dark: '#251a25' };

/** The mode a page starts in: the reader's saved choice, then their system setting, then light. */
export function startingTheme(saved: string | null, prefersDark: boolean): Theme {
  // Self-contained on purpose: Base.astro copies this function's source into an inline script.
  if (saved === 'light' || saved === 'dark') return saved;
  return prefersDark ? 'dark' : 'light';
}
