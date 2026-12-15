import { describe, expect, it } from '@jest/globals';
import { applyKey, formatWorkTime } from '../src/calculator';

describe('applyKey', () => {
  it('appends digits', () => {
    expect(applyKey('', '4')).toBe('4');
    expect(applyKey('4', '3')).toBe('43');
  });

  it('replaces a leading zero', () => {
    expect(applyKey('0', '7')).toBe('7');
  });

  it('adds a decimal point only once and prefixes 0 when empty', () => {
    expect(applyKey('', '.')).toBe('0.');
    expect(applyKey('12', '.')).toBe('12.');
    expect(applyKey('12.5', '.')).toBe('12.5');
  });

  it('allows at most two decimals', () => {
    expect(applyKey('1.2', '3')).toBe('1.23');
    expect(applyKey('1.23', '4')).toBe('1.23');
  });

  it('allows at most seven whole digits', () => {
    expect(applyKey('123456', '7')).toBe('1234567');
    expect(applyKey('1234567', '8')).toBe('1234567');
  });

  it('deletes the last character', () => {
    expect(applyKey('12.5', 'delete')).toBe('12.');
    expect(applyKey('', 'delete')).toBe('');
  });
});

describe('formatWorkTime', () => {
  it('formats minutes, hours and both', () => {
    expect(formatWorkTime(0.75)).toBe('45 min');
    expect(formatWorkTime(3)).toBe('3 h');
    expect(formatWorkTime(2.55)).toBe('2 h 33 min');
  });
});
