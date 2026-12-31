import { expect, test } from 'vitest';
import { LASTS, MOST, begin, isOn, lower, minutesLeft, settle, table, win } from '../src/features/contest/contest';

const T = 1_800_000_000_000;

test('each win is worth its lives times a number that grows, up to a most, and starting again takes one off', () => {
  let c = begin(T);
  c = win(c, 3);
  expect(c).toMatchObject({ points: 3, times: 2, levels: 1 });
  c = win(c, 2);
  expect(c).toMatchObject({ points: 7, times: 3 });
  expect(lower(c)).toMatchObject({ points: 7, times: 2 });
  expect(lower(begin(T)).times).toBe(1);
  for (let i = 0; i < 9; i++) c = win(c, 1);
  expect(c.times).toBe(MOST);
});

test('it is over after 24 hours, or when the clock was turned back, and then it becomes an earlier day', () => {
  const c = win(begin(T), 3);
  expect([isOn(c, T), isOn(c, T + LASTS - 1), isOn(c, T + LASTS), isOn(c, T - 1), isOn(null, T)]).toEqual([true, true, false, false, false]);
  expect(minutesLeft(c, T)).toBe(24 * 60);
  expect(settle(c, [], T + 5)).toEqual({ contest: c, best: [] });
  const best = [{ start: 1, points: 9 }, { start: 2, points: 5 }, { start: 3, points: 2 }];
  expect(settle(c, best, T + LASTS)).toEqual({ contest: null, best: [best[0], best[1], { start: T, points: 3 }] });
  expect(settle(begin(T), best, T + LASTS).best).toEqual(best);
});

test('the table has one line for everyone else on the device, and all the earlier days of the one who looks', () => {
  const mine = { id: '1', contest: { start: T, points: 6, times: 2, levels: 1 }, best: [{ start: 1, points: 9 }, { start: 2, points: 4 }] };
  const theirs = { id: '2', contest: null, best: [{ start: 3, points: 6 }, { start: 4, points: 1 }] };
  expect(table([mine, theirs, { id: '3', contest: null, best: [] }], '1', T + 1)).toEqual([
    { player: '1', points: 9, start: 1 }, { player: '1', points: 6, start: null }, { player: '2', points: 6, start: 3 }, { player: '1', points: 4, start: 2 },
  ]);
  expect(table([mine, theirs], '2', T + 1).map((r) => [r.player, r.points])).toEqual([['1', 9], ['2', 6], ['2', 1]]);
});
