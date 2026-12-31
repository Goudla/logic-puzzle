import type { PlayBoard } from '../engine/level-path';
import { unpack } from './pack';

/** One thing to do. A `place` or a `cross` step is about its own squares, and no others can be used. An `alone` step is the rest of the board. */
export type Step =
  | { readonly kind: 'place'; readonly says: 'land' | 'left'; readonly cell: number }
  | { readonly kind: 'cross'; readonly says: 'region' | 'row' | 'column' | 'touch' | 'drag'; readonly cells: readonly number[]; /** The piece they are crossed out for. */ readonly by: number }
  | { readonly kind: 'alone'; readonly says: 'rest' | 'fresh' };

/** Tiny boards, made for this. The first one is walked through, and the second is the player's own. */
export const lesson: readonly { readonly board: PlayBoard; readonly steps: readonly Step[] }[] = [
  {
    board: unpack('4 0011221122332333  1302 1 0 0'),
    steps: [
      { kind: 'place', says: 'land', cell: 1 },
      { kind: 'cross', says: 'region', cells: [0], by: 1 },
      { kind: 'cross', says: 'row', cells: [2, 3], by: 1 },
      { kind: 'cross', says: 'column', cells: [5, 9, 13], by: 1 },
      { kind: 'cross', says: 'touch', cells: [4, 6], by: 1 },
      { kind: 'place', says: 'left', cell: 7 },
      { kind: 'cross', says: 'drag', cells: [10, 11, 15], by: 7 },
      { kind: 'alone', says: 'rest' },
    ],
  },
  { board: unpack('4 3311231133003330  2031 1 c 2'), steps: [{ kind: 'alone', says: 'fresh' }] },
];
