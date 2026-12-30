import { type Board } from './board';

/**
 * Tries every arrangement, row by row, from the regions alone. It knows nothing of the
 * ideas list, so it can be used to check it. Each solution is the cell of the piece in each row.
 */
export function findSolutions(board: Pick<Board, 'size' | 'regions'>, limit = 2, deadline = Infinity): number[][] {
  const { size, regions } = board;
  const found: number[][] = [];
  const cells: number[] = [];
  let ticks = 0;
  const place = (row: number, columns: number, used: number, last: number) => {
    if (row === size) {
      found.push(cells.slice());
      return;
    }
    if ((++ticks & 1023) === 0 && Date.now() > deadline) throw new Error('solution count took too long');
    for (let c = 0; c < size; c++) {
      if (columns & (1 << c) || Math.abs(c - last) <= 1) continue;
      const region = 1 << regions[row * size + c];
      if (used & region) continue;
      cells[row] = row * size + c;
      place(row + 1, columns | (1 << c), used | region, c);
      if (found.length >= limit) return;
    }
  };
  place(0, 0, 0, -9);
  return found;
}
