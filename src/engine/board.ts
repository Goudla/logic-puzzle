/** Plain board maths. Cells are numbered row by row: cell = row * size + col. */
export type Board = {
  readonly size: number;
  /** Region index of every cell. */
  readonly regions: readonly number[];
  /** Pieces that are on the board from the start. */
  readonly givens: readonly number[];
};

export type UnitKind = 'row' | 'column' | 'region';
export type Unit = { readonly kind: UnitKind; readonly index: number; readonly cells: readonly number[] };

export const rowOf = (size: number, cell: number) => Math.floor(cell / size);
export const colOf = (size: number, cell: number) => cell % size;

export function neighbours(size: number, cell: number): number[] {
  const r = rowOf(size, cell);
  const c = colOf(size, cell);
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < size && nc < size) out.push(nr * size + nc);
    }
  return out;
}

export function sideNeighbours(size: number, cell: number): number[] {
  const r = rowOf(size, cell);
  const c = colOf(size, cell);
  const out: number[] = [];
  if (r > 0) out.push(cell - size);
  if (c > 0) out.push(cell - 1);
  if (c < size - 1) out.push(cell + 1);
  if (r < size - 1) out.push(cell + size);
  return out;
}

/** Rows, then columns, then regions. */
export function unitsOf(board: Board): Unit[] {
  const { size, regions } = board;
  const make = (kind: UnitKind, of: (cell: number) => number): Unit[] => {
    const cells: number[][] = Array.from({ length: size }, () => []);
    for (let i = 0; i < size * size; i++) cells[of(i)].push(i);
    return cells.map((list, index) => ({ kind, index, cells: list }));
  };
  return [
    ...make('row', (i) => rowOf(size, i)),
    ...make('column', (i) => colOf(size, i)),
    ...make('region', (i) => regions[i]),
  ];
}

/** For each cell, every other cell that a piece there rules out (idea 1). */
export function sightLines(board: Board): ReadonlySet<number>[] {
  const units = unitsOf(board);
  return Array.from({ length: board.size ** 2 }, (_, cell) => {
    const seen = new Set<number>(neighbours(board.size, cell));
    for (const u of units) if (u.cells.includes(cell)) for (const c of u.cells) seen.add(c);
    seen.delete(cell);
    return seen;
  });
}

export function isConnected(size: number, cells: readonly number[]): boolean {
  if (cells.length === 0) return false;
  const inside = new Set(cells);
  const stack = [cells[0]];
  const seen = new Set(stack);
  while (stack.length) {
    for (const n of sideNeighbours(size, stack.pop()!))
      if (inside.has(n) && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
  }
  return seen.size === cells.length;
}
