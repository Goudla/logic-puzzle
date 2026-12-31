type Point = readonly [x: number, y: number];

/** One cell is this wide in every drawing. */
export const CELL = 100;
const ROUND = 26;

/** The same small wobble everywhere on the sheet, so that neighbouring lands share one cut line. */
export const wobble = ([x, y]: Point): Point => [
  x + 3.4 * (Math.sin(y * 0.043 + 1.3) * 0.6 + Math.sin(x * 0.021 + y * 0.029 + 4) * 0.7),
  y + 3.4 * (Math.sin(x * 0.039 + 0.4) * 0.6 + Math.sin(x * 0.027 - y * 0.023 + 2) * 0.7),
];

/** The edge of one region as a hand-cut line. Works for any shape, so a new board needs no drawing. */
export function outline(size: number, regions: readonly number[], region: number): string {
  return around(size, (i) => regions[i] === region);
}

/** The same cut line round any set of squares. A square is `CELL` wide. */
export const around = (size: number, has: (cell: number) => boolean): string =>
  loops(size, (x, y) => x >= 0 && y >= 0 && x < size && y < size && has(y * size + x)).map((loop) => smooth(softened(loop).map(wobble))).join('');

/** Walks the edge with the region on the right, and gives the corners only. */
function loops(size: number, inside: (x: number, y: number) => boolean): Point[][] {
  const steps: readonly Point[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const sides = new Set<string>();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!inside(x, y)) continue;
    if (!inside(x, y - 1)) sides.add(`${x},${y},0`);
    if (!inside(x + 1, y)) sides.add(`${x + 1},${y},1`);
    if (!inside(x, y + 1)) sides.add(`${x + 1},${y + 1},2`);
    if (!inside(x - 1, y)) sides.add(`${x},${y + 1},3`);
  }
  const found: Point[][] = [];
  for (const first of sides) {
    let [x, y, way] = first.split(',').map(Number);
    const loop: Point[] = [];
    for (let key = first; sides.delete(key); key = `${x},${y},${way}`) {
      x += steps[way][0];
      y += steps[way][1];
      // Where a region meets itself at a corner, turning right first keeps to the same square.
      const next = [1, 0, 3].map((turn) => (way + turn) % 4).find((w) => sides.has(`${x},${y},${w}`) || `${x},${y},${w}` === first);
      if (next === undefined) break;
      if (next !== way) loop.push([x * CELL, y * CELL]);
      way = next;
    }
    found.push(loop);
  }
  return found;
}

/** Rounds each corner and adds points along the sides, so there is something to wobble. */
function softened(loop: readonly Point[]): Point[] {
  const towards = (a: Point, b: Point, by: number): Point => { const far = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) / far) * by, a[1] + ((b[1] - a[1]) / far) * by]; };
  return loop.flatMap((corner, i) => {
    const [before, after] = [loop[(i + loop.length - 1) % loop.length], loop[(i + 1) % loop.length]];
    const [from, to, end] = [towards(corner, before, ROUND), towards(corner, after, ROUND), towards(after, corner, ROUND)];
    const bend = [0, 0.25, 0.5, 0.75, 1].map((t): Point => [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * corner[k] + t * t * to[k]) as unknown as Point);
    const side = Math.hypot(end[0] - to[0], end[1] - to[1]);
    const parts = Math.max(1, Math.round(side / 25));
    return [...bend, ...Array.from({ length: parts - 1 }, (_, k) => towards(to, end, (side * (k + 1)) / parts))];
  });
}

/** A closed curve through every point. */
function smooth(points: readonly Point[]): string {
  const at = (i: number) => points[(i + points.length) % points.length];
  const say = (...numbers: number[]) => numbers.map((n) => n.toFixed(1)).join(' ');
  return `M${say(...at(0))}${points.map((p, i) => {
    const [before, next, after] = [at(i - 1), at(i + 1), at(i + 2)];
    return `C${say(p[0] + (next[0] - before[0]) / 6, p[1] + (next[1] - before[1]) / 6, next[0] - (after[0] - p[0]) / 6, next[1] - (after[1] - p[1]) / 6, ...next)}`;
  }).join('')}Z`;
}
