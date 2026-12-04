import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('formatDate', () => {
  it('formats compactly per language', () => {
    expect(formatDate('2026-12-03', 'en')).toBe('03 Dec 2026');
    expect(formatDate('2026-12-03', 'es')).toBe('03 dic 2026');
  });
});
