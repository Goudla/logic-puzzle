import { expect, test } from 'vitest';
import { dailyBoard, levelBoard, pastDays } from '../src/content/boards';
import daily from '../src/content/daily.json';
import { pack, unpack } from '../src/content/pack';
import levels from '../src/content/path.json';
import { isConnected } from '../src/engine/board';
import { findSolutions } from '../src/engine/exhaustive';
import { effortOf, gradeOf, randomFrom } from '../src/engine/generate';
import { type Idea, Reasoner, apply, solveByIdeas } from '../src/engine/ideas';
import { type PlayBoard, isHard, makeLevel, wantedFor } from '../src/engine/level-path';
import { shapeKey } from '../src/engine/same-board';

const path = levels.path.map(unpack);
const days = daily.map(unpack);
const shipped: PlayBoard[] = [...path, ...Object.values(levels.small).map(unpack), ...days];

test('every shipped board has joined-up regions, one solution, and the level it says', () => {
  for (const b of shipped) {
    for (let r = 0; r < b.size; r++) expect(isConnected(b.size, b.regions.flatMap((x, i) => (x === r ? [i] : [])))).toBe(true);
    expect(findSolutions(b, 3)).toEqual([[...b.solution]]);
    expect(b.givens.every((g) => b.solution.includes(g))).toBe(true);
    expect(gradeOf(b)?.level).toBe(b.level);
  }
});

test('the reasons never contradict the solution, and a level needs its own idea', () => {
  for (const b of shipped) {
    const right = new Set(b.solution);
    const run = solveByIdeas(b);
    expect(run.solved).toBe(true);
    for (const s of run.steps) {
      if (s.place !== undefined) expect(right.has(s.place)).toBe(true);
      expect(s.ruleOut.some((c) => right.has(c))).toBe(false);
    }
    if (b.level > 1) expect(solveByIdeas(b, b.level as Idea).solved).toBe(false);
  }
});

test('no board appears twice, turned or flipped, from size 6 up', () => {
  const keys = shipped.filter((b) => b.size > 5).map((b) => shapeKey(b.size, b.regions));
  expect(new Set(keys).size).toBe(keys.length);
});

test("a region's number says nothing about the row of its piece", () => {
  const inOrder = path.filter((b) => b.size > 5 && b.solution.every((c, row) => b.regions[c] === row));
  expect(inOrder).toHaveLength(0);
});

test('hints alone finish a board from random part-played states', () => {
  const random = randomFrom(99);
  for (const b of shipped.filter((_, i) => i % 40 === 0)) {
    const right = new Set(b.solution);
    const reasoner = new Reasoner(b);
    for (let n = 0; n < 20; n++) {
      const pieces = new Set([...b.givens, ...b.solution.filter(() => random() < 0.3)]);
      const notes = new Set(b.regions.flatMap((_, i) => (!right.has(i) && random() < 0.4 ? [i] : [])));
      while (pieces.size < b.size) {
        const step = reasoner.next({ pieces, notes });
        expect(step).not.toBeNull();
        apply(step!, pieces, notes);
      }
      expect([...pieces].sort((x, y) => x - y)).toEqual([...b.solution]);
    }
  }
});

test('the path starts tiny and follows a hard one with an easier one', () => {
  expect(path[0].size).toBe(4);
  expect(path.slice(1).some((b) => b.size === 4)).toBe(false);
  path.forEach((b, i) => {
    if (isHard(b.level) && path[i + 1]) expect(isHard(path[i + 1].level)).toBe(false);
  });
});

test('a piece in place comes only with boards that ask too much, less and less often, and then never', () => {
  const helped = path.map((b) => b.givens.length > 0);
  path.forEach((b, i) => {
    const bare = effortOf(gradeOf({ ...b, givens: [] })!);
    expect(helped[i], `level ${i + 1}`).toBe(bare > wantedFor(i + 1).alone);
    if (helped[i]) expect(effortOf(gradeOf(b)!), `level ${i + 1}`).toBeLessThan(bare * 0.7);
  });
  const among = (from: number, to: number) => helped.slice(from - 1, to).filter(Boolean).length;
  expect(among(1, 4)).toBe(4);
  expect(among(1, 10)).toBeGreaterThan(among(11, 20));
  expect(among(11, 20)).toBeGreaterThan(among(31, 40));
  expect(among(61, 400)).toBe(0);
});

test('a phone gets a smaller twin of a level that is too wide for it', () => {
  const wide = path.findIndex((b) => b.size === 10) + 1;
  expect(levelBoard(wide, 10).size).toBe(10);
  expect(levelBoard(wide, 8).size).toBe(8);
});

test('levels never run out, and a number always gives the same board', () => {
  const beyond = path.length + 7;
  expect(levelBoard(beyond, 8)).toEqual(makeLevel(beyond, 8));
  expect(makeLevel(beyond, 8).size).toBeLessThanOrEqual(Math.min(8, wantedFor(beyond).size));
});

test('the daily board depends on the date alone', () => {
  expect(dailyBoard('2027-01-04')).toEqual(days[0]);
  expect(dailyBoard('2026-12-01')).toEqual(days[0]);
  expect(dailyBoard('2028-02-29')).toEqual(days[421]);
  expect(dailyBoard('2040-01-01')).toBeNull();
  expect(Math.max(...days.map((b) => b.size))).toBeLessThanOrEqual(8);
  expect(pastDays('2027-01-06', 30)).toEqual(['2027-01-06', '2027-01-05', '2027-01-04']);
});

test('packing a board loses nothing', () => { for (const b of path.slice(0, 50)) expect(unpack(pack(b))).toEqual(b); });
