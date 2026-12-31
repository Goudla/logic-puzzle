import { expect, test } from 'vitest';
import { dailyBoard, levelBoard } from '../src/content/boards';
import { CELL, outline } from '../src/theme/map/outline';

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test('every land on real boards of every size gets a closed border that stays on its own squares', () => {
  for (const { size, regions } of [1, 5, 16, 20, 89, 200].map((n) => levelBoard(n, 10)).concat(dailyBoard('2027-03-09')!)) {
    for (const region of new Set(regions)) {
      const d = outline(size, regions, region);
      expect(d.match(/M/g)?.length).toBe(d.match(/Z/g)?.length);
      const cells = regions.flatMap((r, i) => (r === region ? [i] : []));
      const [xs, ys] = [cells.map((c) => c % size), cells.map((c) => Math.floor(c / size))];
      const all = numbers(d);
      const [across, down] = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2)];
      const loose = 12;
      expect(Math.min(...across)).toBeGreaterThan(Math.min(...xs) * CELL - loose);
      expect(Math.max(...across)).toBeLessThan((Math.max(...xs) + 1) * CELL + loose);
      expect(Math.min(...down)).toBeGreaterThan(Math.min(...ys) * CELL - loose);
      expect(Math.max(...down)).toBeLessThan((Math.max(...ys) + 1) * CELL + loose);
    }
  }
});

test('a land with another inside it gets two borders, and two squares touching at a corner stay two', () => {
  const ring = [0, 0, 0, 0, 1, 0, 0, 0, 0];
  expect(outline(3, ring, 0).match(/M/g)).toHaveLength(2);
  expect(outline(2, [0, 1, 1, 0], 0).match(/M/g)).toHaveLength(2);
});
