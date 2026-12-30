import { PHONE_SIZE } from '../../engine/level-path';

/** Below this, too many taps land on the square next door. */
export const SMALLEST_CELL = 37;
const LARGEST = 10;

/** How wide the board is, and the edge of the tray round it. `height` leaves out the notch and the home bar. */
export function layout(width: number, height: number): { board: number; tray: number } {
  const tray = 4;
  // Header, rules row and the panel under the board.
  const room = height - 52 - 46 - 4 - 204;
  return { board: Math.floor(Math.min(width - 8, 620, Math.max(room, 260)) - tray * 2), tray };
}

/** The largest board that can be tapped with care. Very large text asks for the calmer size too. */
export function largestBoard(board: number, textScale: number): number {
  return textScale >= 1.6 ? PHONE_SIZE : Math.max(PHONE_SIZE, Math.min(LARGEST, Math.floor(board / SMALLEST_CELL)));
}
