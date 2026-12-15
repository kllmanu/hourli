import type { KeypadKey } from '../components/Keypad';

const MAX_WHOLE_DIGITS = 7;

// Applies one keypad press to the price being typed: at most 7 whole digits and 2 decimals.
export function applyKey(price: string, key: KeypadKey) {
  if (key === 'delete') return price.slice(0, -1);
  if (key === '.') {
    if (price.includes('.')) return price;
    return price === '' ? '0.' : `${price}.`;
  }
  const [whole, decimals] = price.split('.');
  if (decimals !== undefined) return decimals.length < 2 ? price + key : price;
  if (whole === '0') return key;
  return whole.length < MAX_WHOLE_DIGITS ? price + key : price;
}

// Work time as hours and minutes, e.g. "2 h 33 min", "45 min" or "3 h".
export function formatWorkTime(hours: number) {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  if (h === 0) return `${min} min`;
  return min === 0 ? `${h} h` : `${h} h ${min} min`;
}
