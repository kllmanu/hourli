export function toHours(amount: number, hourlyRate: number | null) {
  return hourlyRate ? amount / hourlyRate : 0;
}

export function formatHours(hours: number) {
  return (Math.round(hours * 10) / 10).toFixed(1);
}

export function formatEur(amount: number, decimals = 0) {
  return `EUR ${amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

// Shows cents only when the amount has them, e.g. "EUR 50" or "EUR 49.99".
export function formatEurShort(amount: number) {
  return formatEur(amount, Number.isInteger(amount) ? 0 : 2);
}

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function fromDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDayMonth(key: string) {
  return fromDateKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatLongDate(key: string) {
  return fromDateKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatMonth(date: Date) {
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function formatToday() {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function parseAmount(value: string) {
  const amount = Number(value.replace(',', '.'));
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}
