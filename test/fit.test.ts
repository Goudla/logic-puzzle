import { expect, test } from 'vitest';
import { SMALLEST_CELL, largestBoard, layout, readingRoom } from '../src/features/play/fit';

const phones = [[375, 647], [390, 763], [360, 616]] as const;

test.each(phones)('squares stay big enough for a finger at every text size: %s by %s', (width, height) => {
  for (const text of [1, 1.3, 2]) {
    const { board } = layout(width, height, { margin: 7, below: 26 + readingRoom(text) });
    expect(board / largestBoard(board, text)).toBeGreaterThanOrEqual(text === 1 ? SMALLEST_CELL : SMALLEST_CELL - 4);
  }
});
