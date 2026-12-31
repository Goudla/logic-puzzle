import { PHONE_SIZE } from '../../engine/level-path';

/** Below this, too many taps land on the square next door. */
export const SMALLEST_CELL = 37;
const LARGEST = 10;

/** Heights of what stands above and below the board. */
export const heights = { bar: 52, lives: 30, rules: 58, marks: 30, helpers: 80, gaps: 22 } as const;
const around = heights.bar + heights.lives + heights.rules + heights.marks + heights.helpers + heights.gaps;
const TRAY = 4;

/**
 * How wide the board is, the edge of the tray round it, and whether the rest goes beside it. Sizes leave out the notch and the home bar.
 * `margin` is kept free at either side, and `below` under the board for a panel's edge.
 */
export function layout(width: number, height: number, { margin = 4, below = 0 } = {}): { board: number; tray: number; beside: boolean } {
  const beside = width > height;
  const room = beside ? Math.min(height - heights.marks - 12 - below / 2, width - 340) : Math.min(width - margin * 2, Math.max(height - around - below, 260));
  return { board: Math.floor(Math.min(room, beside ? 760 : 700) - TRAY * 2), tray: TRAY, beside };
}

/** The largest board that can be tapped with care. Very large text asks for the calmer size too. */
export function largestBoard(board: number, textScale: number): number {
  return textScale >= 1.6 ? PHONE_SIZE : Math.max(PHONE_SIZE, Math.min(LARGEST, Math.floor(board / SMALLEST_CELL)));
}
