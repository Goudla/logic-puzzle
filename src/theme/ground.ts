import type { ComponentType, ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

/** One part of the ground that comes in its turn while a board is being built. */
export type GroundPart = ComponentType<{
  /** From 0 at the top left corner to 1 at the bottom right. Left out for what comes last, when all the regions are there. */
  readonly turn?: number;
  readonly style?: ViewStyle;
  readonly children: ReactNode;
}>;
export type GroundProps = { readonly size: number; readonly regions: readonly number[]; readonly width: number; readonly patterns: boolean; readonly Part: GroundPart };

type Spot = { readonly region: number; readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly turn: number };
/** Every region with the squares it reaches over, in the order it comes: from the top left corner to the opposite one, as a map is read. */
export function inTurn(size: number, regions: readonly number[]): readonly Spot[] {
  const all = [...new Set(regions)].map((region) => {
    const cells = regions.flatMap((r, i) => (r === region ? [[i % size, Math.floor(i / size)] as const] : []));
    const [xs, ys] = [cells.map(([x]) => x), cells.map(([, y]) => y)];
    return { region, left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs) + 1, bottom: Math.max(...ys) + 1, far: cells.reduce((sum, [x, y]) => sum + x + y, 0) / cells.length };
  }).sort((a, b) => a.far - b.far);
  const [first, last] = [all[0].far, all[all.length - 1].far];
  return all.map(({ far, ...spot }) => ({ ...spot, turn: last > first ? (far - first) / (last - first) : 0 }));
}
