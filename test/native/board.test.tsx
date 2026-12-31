import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { levelBoard } from '../../src/content/boards';
import { Board } from '../../src/features/play/Board';
import { usePlay } from '../../src/features/play/store';
import { useProgress } from '../../src/features/progress';
import { touch } from './finger';


const LEVEL = 12;
const board = levelBoard(LEVEL, 8);
const CELL = 44;
const middle = (i: number) => ({ x: ((i % board.size) + 0.5) * CELL, y: (Math.floor(i / board.size) + 0.5) * CELL });
const empty = board.regions.map((_, i) => i).filter((i) => !board.solution.includes(i));
const play = usePlay.getState;
const letter = (i: number) => play().session!.cells[i];

const passed = jest.fn();

/** The real board on the real game, as the play screen puts them together. */
function Playing() {
  const { session, tap, place, note } = usePlay();
  if (!session) return null;
  return (
    <GestureHandlerRootView>
      <Board board={session.board} cells={session.cells} width={CELL * session.board.size} event={session.event} pointer={null} patterns still won={false}
        locked={session.status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={passed} />
    </GestureHandlerRootView>
  );
}

let clock = 1_000_000;
const wait = (ms: number) => { clock += ms; };

beforeEach(async () => {
  jest.spyOn(Date, 'now').mockImplementation(() => clock);
  wait(5000);
  passed.mockClear();
  await AsyncStorage.clear();
  await act(async () => { await useProgress.getState().open(); await play().open({ kind: 'level', n: LEVEL }, 8); });
  await render(<Playing />);
  expect(screen.getByTestId('board')).toBeTruthy();
});
afterEach(() => { jest.restoreAllMocks(); });

test('a still tap crosses a square out, and a later one clears it', async () => {
  await touch([middle(empty[0])]);
  expect(letter(empty[0])).toBe('n');
  wait(600);
  await touch([middle(empty[0])]);
  expect(letter(empty[0])).toBe('.');
});

test('a finger that rolls a little still taps the square it came down on', async () => {
  const { x, y } = middle(empty[0]);
  await touch([{ x, y }, { x: x + 3, y }, { x: x + 8, y: y + 6 }]);
  expect(play().session!.cells.match(/n/g)).toHaveLength(1);
  expect(letter(empty[0])).toBe('n');
});

test('a double tap places a piece as one act', async () => {
  const [right] = board.solution;
  await touch([middle(right)]);
  wait(150);
  await touch([middle(right)]);
  expect(letter(right)).toBe('p');
  expect(play().session).toMatchObject({ lives: 3, past: [], event: { kind: 'right' } });
});

test('a drag crosses out every empty square on its way, in one act', async () => {
  const row = Array.from({ length: board.size }, (_, i) => i);
  await touch(row.map(middle));
  expect(row.map(letter).join('')).toBe('n'.repeat(board.size));
  expect(play().session!.past).toHaveLength(1);
  // The first move is already in the second square, so every square after the first gives one tick.
  expect(passed).toHaveBeenCalledTimes(board.size - 1);
});

test('the square under a finger answers before the finger lifts, and not for a second finger', async () => {
  await touch([middle(empty[0])], { stillDown: true });
  expect(screen.getByTestId('pressed', { includeHiddenElements: true })).toBeTruthy();
  await touch([middle(empty[0])], { interrupted: true });
  expect(screen.queryByTestId('pressed')).toBeNull();
  await touch([middle(empty[0])], { secondFinger: true, stillDown: true });
  expect(screen.queryByTestId('pressed')).toBeNull();
});

test('a second finger or an interruption does nothing, for a tap and for a drag', async () => {
  const before = play().session!.cells;
  const drag = [0, 1, 2, 3].map(middle);
  for (const how of [{ secondFinger: true }, { interrupted: true }]) { await touch([middle(empty[0])], how); await touch(drag, how); }
  expect(play().session!.cells).toBe(before);
  wait(600);
  await touch([middle(empty[0])]);
  expect(letter(empty[0])).toBe('n');
});
