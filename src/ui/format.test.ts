import { describe, expect, it } from 'vitest';
import { formatDate, formatPeriod, formatTenure } from './format';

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

describe('formatPeriod', () => {
  const ym = (year: number, month: number | null = null) => ({ year, month });
  it('formats years, months and ongoing ranges per language', () => {
    expect(formatPeriod({ from: ym(2023), to: null }, 'es')).toBe('2023');
    expect(formatPeriod({ from: ym(2019), to: ym(2022) }, 'en')).toBe('2019–2022');
    expect(formatPeriod({ from: ym(2024), to: 'present' }, 'es')).toBe('2024–presente');
    expect(formatPeriod({ from: ym(2025, 12), to: 'present' }, 'es')).toBe('dic 2025 – presente');
    expect(formatPeriod({ from: ym(2025, 12), to: 'present' }, 'en')).toBe('Dec 2025 – present');
    expect(formatPeriod({ from: ym(2022, 9), to: ym(2024, 3) }, 'es')).toBe('sep 2022 – mar 2024');
    expect(formatPeriod({ from: ym(2021), to: ym(2021) }, 'en')).toBe('2021');
  });
});
