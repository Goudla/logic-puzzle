import { PHONE_SIZE } from '../../engine/level-path';

/** Below this, too many taps land on the square next door. */
export const SMALLEST_CELL = 37;
const LARGEST = 10;

/** How wide the board is, the edge of the tray round it, and whether the panel goes beside it. Sizes leave out the notch and the home bar. */
export function layout(width: number, height: number): { board: number; tray: number; beside: boolean } {
  const tray = 4;
  const beside = width > height;
  // Below the board go the header, the rules row and the panel. Beside it they need a column of their own.
  const room = beside ? Math.min(height - 16, width - 340) : Math.min(width - 8, Math.max(height - 52 - 46 - 4 - 204, 260));
  return { board: Math.floor(Math.min(room, beside ? 760 : 700) - tray * 2), tray, beside };
}

/** The largest board that can be tapped with care. Very large text asks for the calmer size too. */
export function largestBoard(board: number, textScale: number): number {
  return textScale >= 1.6 ? PHONE_SIZE : Math.max(PHONE_SIZE, Math.min(LARGEST, Math.floor(board / SMALLEST_CELL)));
}
