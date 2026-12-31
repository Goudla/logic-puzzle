import { expect, test } from 'vitest';
import { idOf, prizes } from '../src/content/prizes';
import { type Deeds, earned, gained, giftOf } from '../src/features/prizes/earned';

const none: Deeds = { levels: 0, weeks: 0, dailies: 0, run: 0, contest: 0 };

test('every prize has one plain goal or is there from the start, and a player can always wear something', () => {
  expect(new Set(prizes.map(idOf)).size).toBe(prizes.length);
  for (const { goal } of prizes) expect(Object.keys(goal).length).toBeLessThan(2);
  const start = earned(none);
  expect(start.filter((p) => p.kind === 'face')).toHaveLength(3);
  expect(start.filter((p) => p.kind === 'frame').length).toBeGreaterThan(0);
  expect(start.filter((p) => p.kind === 'thing')).toHaveLength(0);
});

test('a level brings only what it has just earned, and more play never takes anything away', () => {
  expect(gained({ ...none, levels: 2 }, { ...none, levels: 3 }).map(idOf)).toEqual(['thing0']);
  expect(gained({ ...none, levels: 3 }, { ...none, levels: 4 })).toEqual([]);
  for (const key of Object.keys(none) as (keyof Deeds)[]) {
    let last = 0;
    for (let n = 0; n <= 120; n++) { const now = earned({ ...none, [key]: n }).length; expect(now).toBeGreaterThanOrEqual(last); last = now; }
  }
});

test('the first six full weeks each end with a gift', () => {
  expect([0, 1, 2, 3, 4, 5].every((week) => giftOf(week))).toBe(true);
  expect(giftOf(6)).toBeUndefined();
});
