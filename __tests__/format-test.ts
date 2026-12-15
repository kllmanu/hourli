import { describe, expect, it } from '@jest/globals';
import { formatEur, formatEurShort, formatHours, fromDateKey, parseAmount, toDateKey, toHours } from '../src/format';

describe('format helpers', () => {
  it('converts EUR to hours, or 0 without a rate', () => {
    expect(toHours(50, 16.875)).toBeCloseTo(2.963, 3);
    expect(toHours(50, null)).toBe(0);
  });

  it('rounds hours to one decimal', () => {
    expect(formatHours(2.96)).toBe('3.0');
    expect(formatHours(0.04)).toBe('0.0');
    expect(formatHours(12.25)).toBe('12.3');
  });

  it('formats euros with thousands separators', () => {
    expect(formatEur(2700)).toBe('EUR 2,700');
    expect(formatEur(16.875, 2)).toBe('EUR 16.88');
    expect(formatEurShort(50)).toBe('EUR 50');
    expect(formatEurShort(49.9)).toBe('EUR 49.90');
  });

  it('parses amounts with comma or dot and rejects invalid input', () => {
    expect(parseAmount('12,5')).toBe(12.5);
    expect(parseAmount('12.5')).toBe(12.5);
    expect(parseAmount('abc')).toBe(0);
    expect(parseAmount('-3')).toBe(0);
    expect(parseAmount('')).toBe(0);
  });

  it('round-trips date keys', () => {
    const date = new Date(2026, 11, 5);
    expect(toDateKey(date)).toBe('2026-12-05');
    expect(fromDateKey('2026-12-05').getTime()).toBe(date.getTime());
  });
});
