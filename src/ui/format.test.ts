import { describe, expect, it } from 'vitest';
import { formatDate, formatTenure } from './format';

describe('formatDate', () => {
  it('formats compactly per language', () => {
    expect(formatDate('2026-12-03', 'en')).toBe('03 Dec 2026');
    expect(formatDate('2026-12-03', 'es')).toBe('03 dic 2026');
  });
});

describe('formatTenure', () => {
  it('describes ongoing, single-year and multi-year teaching', () => {
    expect(formatTenure(2024, null, 'es')).toBe('desde 2024');
    expect(formatTenure(2024, null, 'en')).toBe('since 2024');
    expect(formatTenure(2025, 2025, 'es')).toBe('2025');
    expect(formatTenure(2023, 2025, 'en')).toBe('2023–2025');
    expect(formatTenure(null, 2025, 'en')).toBe('2025');
    expect(formatTenure(null, null, 'es')).toBeNull();
  });
});
