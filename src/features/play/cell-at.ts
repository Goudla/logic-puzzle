/** The cell under a touch, or null when it is off the board. */
export function cellAt(size: number, cell: number, x: number, y: number): number | null {
  const c = Math.floor(x / cell);
  const r = Math.floor(y / cell);
  return r < 0 || c < 0 || r >= size || c >= size ? null : r * size + c;
}
