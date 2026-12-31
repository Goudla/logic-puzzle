import { expect, test } from 'vitest';
import { before, daysIn, doneIn, hasMonth, isOpen, step } from '../src/features/daily/month';

test('a month has its days, begins on the right weekday and leads to the next', () => {
  expect([daysIn('2027-02').length, daysIn('2028-02').length, daysIn('2027-12').at(-1)]).toEqual([28, 29, '2027-12-31']);
  // 1 February 2027 is a Monday, and 1 August a Sunday.
  expect([before('2027-02', 1), before('2027-08', 1)]).toEqual([0, 6]);
  // Where weeks begin on a Sunday, as in the United States.
  expect([before('2027-02', 0), before('2027-08', 0)]).toEqual([1, 0]);
  expect([step('2027-12', 1), step('2027-01', -1)]).toEqual(['2028-01', '2026-12']);
});

test('today and every past board are open, and nothing else', () => {
  const now = '2027-03-09';
  expect(['2027-01-03', '2027-01-04', '2027-03-08', now, '2027-03-10'].map((d) => isOpen(d, now))).toEqual([false, true, true, true, false]);
  expect(['2026-12', '2027-01', '2027-03', '2027-04'].map((m) => hasMonth(m, now))).toEqual([false, true, true, false]);
  // Before the first day of the list there is still a board for today.
  expect([isOpen('2026-12-31', '2026-12-31'), hasMonth('2026-12', '2026-12-31')]).toEqual([true, true]);
  expect(doneIn('2027-03', { '2027-03-01': 1, '2027-03-09': 1, '2027-02-28': 1 })).toBe(2);
});
