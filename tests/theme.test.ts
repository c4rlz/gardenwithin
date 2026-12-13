import { describe, expect, test } from 'vitest';
import { startingTheme } from '../src/lib/theme';

describe('startingTheme (the mode a page opens in)', () => {
  test('a saved choice wins over the system setting', () => {
    expect(startingTheme('dark', false)).toBe('dark');
    expect(startingTheme('light', true)).toBe('light');
  });

  test('with nothing saved, the system setting decides', () => {
    expect(startingTheme(null, true)).toBe('dark');
  });

  test('with nothing saved and no dark preference, it is light', () => {
    expect(startingTheme(null, false)).toBe('light');
  });

  test('ignores a saved value it does not recognise', () => {
    expect(startingTheme('blue', true)).toBe('dark');
    expect(startingTheme('blue', false)).toBe('light');
  });

  test('still works when copied out as source, as the inline script in Base.astro does', () => {
    const copy = new Function('return ' + startingTheme.toString())() as typeof startingTheme;
    expect(copy('dark', false)).toBe('dark');
    expect(copy('light', true)).toBe('light');
    expect(copy(null, true)).toBe('dark');
    expect(copy(null, false)).toBe('light');
    expect(copy('blue', true)).toBe('dark');
  });
});
