import { describe, expect, it } from 'vitest';
import { formatMeta } from '../formatMeta';

describe('formatMeta', () => {
  it('joins the year and the rating, skipping what is unknown', () => {
    expect(formatMeta('2014', 8.25)).toBe('2014 · ★ 8.3');
    expect(formatMeta(null, 7)).toBe('★ 7.0');
    expect(formatMeta('2014', null)).toBe('2014');
    expect(formatMeta(null, null)).toBe('');
  });
});
