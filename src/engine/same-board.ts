/** The same text for a board however it is turned, flipped or numbered. */
export function shapeKey(size: number, regions: readonly number[]): string {
  const keys: string[] = [];
  for (let turn = 0; turn < 8; turn++) {
    const names = new Map<number, number>();
    let key = '';
    for (let r = 0; r < size; r++)
      for (let c = 0; c < size; c++) {
        let [y, x] = turn & 1 ? [c, r] : [r, c];
        if (turn & 2) y = size - 1 - y;
        if (turn & 4) x = size - 1 - x;
        const region = regions[y * size + x];
        if (!names.has(region)) names.set(region, names.size);
        key += names.get(region)!.toString(36);
      }
    keys.push(key);
  }
  return `${size}:${keys.sort()[0]}`;
}
