import { FIRST_DAY } from '../../content/boards';

/** A month as `2027-03`. */
export const monthOf = (date: string) => date.slice(0, 7);

export function daysIn(month: string): string[] {
  const [y, m] = month.split('-').map(Number);
  return Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
}

/** Empty places before the first of the month, for weeks that begin on this day. Sunday is nought. */
export const before = (month: string, weekday: number) => (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 7 - weekday) % 7;

export function step(month: string, by: 1 | -1): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

/** Today's board, and every one since the first. */
export const isOpen = (date: string, now: string) => date === now || (date >= FIRST_DAY && date < now);

/** The months that have a board in them. */
export const hasMonth = (month: string, now: string) => month <= monthOf(now) && (month >= monthOf(FIRST_DAY) || month === monthOf(now));

export const doneIn = (month: string, days: Readonly<Record<string, unknown>>) => Object.keys(days).filter((d) => monthOf(d) === month).length;
