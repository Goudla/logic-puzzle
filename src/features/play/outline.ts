import type { Board } from '../../engine/board';

/** The lines between regions, as one path. `cell` is the width of a cell in points. */
export function regionLines({ size, regions }: Pick<Board, 'size' | 'regions'>, cell: number): string {
  const point = (r: number, c: number) => `${+(c * cell).toFixed(2)} ${+(r * cell).toFixed(2)}`;
  const parts: string[] = [];
  const run = (differs: (step: number) => boolean, at: (step: number) => string) => {
    for (let i = 0; i < size; ) {
      if (!differs(i)) { i++; continue; }
      let path = `M${at(i)}`;
      while (i < size && differs(i)) path += `L${at(++i)}`;
      parts.push(path);
    }
  };
  for (let line = 1; line < size; line++) {
    run((c) => regions[(line - 1) * size + c] !== regions[line * size + c], (c) => point(line, c));
    run((r) => regions[r * size + line - 1] !== regions[r * size + line], (r) => point(r, line));
  }
  return parts.join('');
}

/** The cell under a touch, or null when it is off the board. */
export function cellAt(size: number, cell: number, x: number, y: number): number | null {
  const c = Math.floor(x / cell);
  const r = Math.floor(y / cell);
  return r < 0 || c < 0 || r >= size || c >= size ? null : r * size + c;
}
