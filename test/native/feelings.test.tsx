import { afterEach, expect, jest, test } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { levelBoard } from '../../src/content/boards';
import { place, start } from '../../src/engine/session';
import { Board } from '../../src/features/play/Board';
import { ThemeProvider, themes } from '../../src/theme';
import { motion } from '../../src/ui/motion';

const board = levelBoard(16, 8);
const Named = ({ mood }: { mood: string }) => <Text>{mood}</Text>;
const show = (session: ReturnType<typeof start>, won = false) => (
  <ThemeProvider theme={{ ...themes.plain, Piece: Named }}>
    <GestureHandlerRootView>
      <Board board={board} cells={session.cells} width={300} event={session.event} pointer={null} patterns still={false} won={won} locked={won} onTap={jest.fn()} onPlace={jest.fn()} onNote={jest.fn()} onPass={jest.fn()} />
    </GestureHandlerRootView>
  </ThemeProvider>
);
const count = (mood: string) => screen.queryAllByText(mood, { includeHiddenElements: true }).length;
const later = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

afterEach(() => { jest.useRealTimers(); });

test('a piece is delighted when it lands, and then goes back to looking around', async () => {
  jest.useFakeTimers();
  const session = place(start(board), board.solution[0]);
  await render(show(session));
  expect(count('happy')).toBe(1);
  await later(motion.feeling + 50);
  expect([count('happy'), count('calm')]).toEqual([0, 1]);
});

test('every piece stays delighted on a finished board', async () => {
  jest.useFakeTimers();
  const session = board.solution.reduce((s, cell) => place(s, cell), start(board));
  await render(show(session, true));
  await later(motion.feeling * 2);
  expect(count('happy')).toBe(board.size);
});
