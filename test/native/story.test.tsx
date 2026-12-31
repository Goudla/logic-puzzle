import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { levelBoard } from '../../src/content/boards';
import { type Session, place, restart, start } from '../../src/engine/session';
import { Key } from '../../src/features/play/Key';
import { Rolling } from '../../src/features/play/Rolling';
import { COUNTED, HOME, OVER, usePlaces, useStories } from '../../src/features/play/use-stories';
import * as feedback from '../../src/lib/feedback';

const board = levelBoard(16, 8);
const right = board.solution.filter((c) => !board.givens.includes(c));
const from = board.givens.length;

/** The key and the score as the play screen puts them together, and how many stories run. */
function Playing({ session, still = false }: { session: Session; still?: boolean }) {
  const places = usePlaces();
  const { stories, waiting, uncounted } = useStories(session, { still, sound: true, vibration: true });
  return <><Rolling value={session.score} still={still} colour="black" hot="gold" /><Key session={session} waiting={waiting} uncounted={uncounted} places={places} still={still} news={null} lamps={false} undo={() => undefined} /><Text testID="running">{stories.length}</Text></>;
}
const counted = () => screen.queryAllByText(/of 6 lands$/, { includeHiddenElements: true }).map((t) => Number(String(t.props.children).split(' ')[0]))[0];
const running = () => screen.getByTestId('running').props.children;
const later = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

let arrive: ReturnType<typeof jest.spyOn>;
beforeEach(async () => { await AsyncStorage.clear(); jest.useFakeTimers(); arrive = jest.spyOn(feedback, 'arrive').mockImplementation(() => undefined); });
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

test('the count goes up when the ember is home, and not before', async () => {
  const session = place(start(board), right[0]);
  const { rerender } = await render(<Playing session={start(board)} />);
  await rerender(<Playing session={start(board)} />);
  expect(counted()).toBe(from);
  await rerender(<Playing session={session} />);
  expect(counted()).toBe(from);
  await later(HOME + 20);
  // The marker first, and then the number.
  expect(screen.getByTestId(`found-${board.regions[right[0]]}`, { includeHiddenElements: true })).toBeTruthy();
  expect(counted()).toBe(from);
  await later(COUNTED - HOME);
  expect(counted()).toBe(from + 1);
  expect(arrive).toHaveBeenCalledTimes(1);
  expect(arrive.mock.calls[0][0]).toBe(from + 1);
  await later(OVER);
  expect(running()).toBe(0);
});

test('three quick ones are told side by side and the count ends right', async () => {
  let session = start(board);
  const { rerender } = await render(<Playing session={session} />);
  for (const cell of right.slice(0, 3)) { session = place(session, cell); await rerender(<Playing session={session} />); await later(150); }
  expect([counted(), running()]).toEqual([from, 3]);
  await later(COUNTED - 150);
  expect(counted()).toBe(from + 3);
  expect(arrive.mock.calls.map((call: unknown[]) => call[0])).toEqual([from + 1, from + 2, from + 3]);
});

test('a new start half-way ends the flight, and nothing arrives later', async () => {
  const session = place(start(board), right[0]);
  const { rerender } = await render(<Playing session={start(board)} />);
  await rerender(<Playing session={session} />);
  await later(500);
  await rerender(<Playing session={restart(session)} />);
  expect([counted(), running()]).toEqual([from, 0]);
  await later(OVER * 2);
  expect(counted()).toBe(from);
  expect(arrive).not.toHaveBeenCalled();
});

test('with less movement nothing flies and the count is right at once', async () => {
  const { rerender } = await render(<Playing still session={start(board)} />);
  await rerender(<Playing still session={place(start(board), right[0])} />);
  expect(counted()).toBe(from + 1);
  await later(400);
  expect(arrive).toHaveBeenCalledTimes(1);
});
