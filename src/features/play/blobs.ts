import type { Board } from '../../engine/board';

type Point = readonly [x: number, y: number];

/**
 * Each region as one rounded shape with a gap round it, as one path per region.
 * `gap` is the space between two regions and `round` the corner radius, both in points.
 */
export function regionBlobs({ size, regions }: Pick<Board, 'size' | 'regions'>, cell: number, gap: number, round: number): string[] {
  const at = (r: number, c: number) => (r < 0 || c < 0 || r >= size || c >= size ? -1 : regions[r * size + c]);
  return Array.from({ length: Math.max(...regions) + 1 }, (_, region) =>
    loopsOf(size, (r, c) => at(r, c) === region).map((loop) => rounded(inset(loop, cell, gap / 2), round)).join(''));
}

/** Walks the edge of a shape made of cells, keeping the shape on the right. Corner points only. */
function loopsOf(size: number, inside: (r: number, c: number) => boolean): Point[][] {
  // An edge runs from a grid point in direction 0 right, 1 down, 2 left, 3 up.
  const edges = new Set<string>();
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) {
      if (!inside(r, c)) continue;
      if (!inside(r - 1, c)) edges.add(`${c},${r},0`);
      if (!inside(r, c + 1)) edges.add(`${c + 1},${r},1`);
      if (!inside(r + 1, c)) edges.add(`${c + 1},${r + 1},2`);
      if (!inside(r, c - 1)) edges.add(`${c},${r + 1},3`);
    }
  const loops: Point[][] = [];
  while (edges.size) {
    const [first] = edges;
    let [x, y, way] = first.split(',').map(Number);
    const loop: Point[] = [];
    let key = first;
    do {
      edges.delete(key);
      x += [1, 0, -1, 0][way];
      y += [0, 1, 0, -1][way];
      // Where a shape meets itself at a corner, turning right keeps to the same cell.
      const next = [1, 0, 3].map((turn) => (way + turn) % 4).find((w) => edges.has(`${x},${y},${w}`) || `${x},${y},${w}` === first)!;
      if (next !== way) loop.push([x, y]);
      way = next;
      key = `${x},${y},${way}`;
    } while (key !== first);
    loops.push(loop);
  }
  return loops;
}

/** Moves every side inwards. Sides are straight along the grid, so each corner moves by both of its sides. */
function inset(loop: readonly Point[], cell: number, by: number): Point[] {
  return loop.map(([x, y], i) => {
    const before = loop[(i + loop.length - 1) % loop.length];
    const after = loop[(i + 1) % loop.length];
    const inwards = (from: Point, to: Point): Point => [-Math.sign(to[1] - from[1]), Math.sign(to[0] - from[0])];
    const [a, b] = [inwards(before, [x, y]), inwards([x, y], after)];
    return [x * cell + (a[0] + b[0]) * by, y * cell + (a[1] + b[1]) * by];
  });
}

function rounded(loop: readonly Point[], radius: number): string {
  const f = (n: number) => +n.toFixed(2);
  const parts = loop.map((corner, i) => {
    const before = loop[(i + loop.length - 1) % loop.length];
    const after = loop[(i + 1) % loop.length];
    const towards = (to: Point): Point => {
      const length = Math.hypot(to[0] - corner[0], to[1] - corner[1]);
      const step = Math.min(radius, length / 2) / length;
      return [corner[0] + (to[0] - corner[0]) * step, corner[1] + (to[1] - corner[1]) * step];
    };
    const [a, b] = [towards(before), towards(after)];
    return `${i ? 'L' : 'M'}${f(a[0])} ${f(a[1])}Q${f(corner[0])} ${f(corner[1])} ${f(b[0])} ${f(b[1])}`;
  });
  return `${parts.join('')}Z`;
}
