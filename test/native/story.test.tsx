import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { levelBoard } from '../../src/content/boards';
import { type Session, note, place, restart, start } from '../../src/engine/session';
import { Key } from '../../src/features/play/Key';
import { Rolling } from '../../src/features/play/Rolling';
import { clockOf, usePlaces, useStories } from '../../src/features/play/use-stories';
import * as feedback from '../../src/lib/feedback';
import { motion } from '../../src/ui/motion';

const board = levelBoard(16, 8);
const right = board.solution.filter((c) => !board.givens.includes(c));
const from = board.givens.length;
const { leaves: LEAVES, home: HOME, counted: COUNTED, over: OVER } = clockOf(false);

/** The key and the score as the play screen puts them together, and how many stories run. */
function Playing({ session, still = false }: { session: Session; still?: boolean }) {
  const places = usePlaces();
  const { stories, waiting, flying, uncounted } = useStories(session, { still, sound: true, vibration: true });
  return <><Rolling value={session.score} still={still} colour="black" hot="gold" /><Key session={session} waiting={waiting} flying={flying} uncounted={uncounted} places={places} still={still} news={null} lamps={false} undo={() => undefined} /><Text testID="running">{stories.length}</Text></>;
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

test('the score has its beat to itself: the ember leaves when the number goes, and only then does the key move', () => {
  const { points, read, cheer, roll, score } = motion.story;
  expect(score).toBe(points);
  expect(score + roll).toBeLessThan(LEAVES);
  // The number is fading when the ember leaves, and the praise is off the key.
  expect(LEAVES).toBeGreaterThanOrEqual(points + read - 170);
  expect(points + cheer + motion.leave).toBeLessThanOrEqual(LEAVES);
  expect(HOME).toBeGreaterThan(LEAVES);
  expect(COUNTED).toBeGreaterThan(HOME);
  const still = clockOf(true);
  expect(still.leaves).toBe(points + motion.story.calm);
  expect(still.home).toBe(still.leaves);
  expect(still.counted).toBeGreaterThan(still.home);
});

test('when the next one lands, the ember before it leaves at once, and the count ends right', async () => {
  let session = start(board);
  const { rerender } = await render(<Playing session={session} />);
  for (const cell of right.slice(0, 3)) { session = place(session, cell); await rerender(<Playing session={session} />); await later(150); }
  expect([counted(), running()]).toEqual([from, 3]);
  // The first left after 150 ms and not after 930. So it is home that much sooner.
  await later(COUNTED - LEAVES - 300 + 20);
  expect(counted()).toBe(from + 1);
  await later(150);
  expect(counted()).toBe(from + 2);
  // The last one has all its time.
  await later(LEAVES - 70);
  expect(counted()).toBe(from + 2);
  await later(100);
  expect(counted()).toBe(from + 3);
  expect(arrive.mock.calls.map((call: unknown[]) => call[0])).toEqual([from + 1, from + 2, from + 3]);
});

test('a cross in between hurries nothing', async () => {
  const one = place(start(board), right[0]);
  const { rerender } = await render(<Playing session={start(board)} />);
  await rerender(<Playing session={one} />);
  await later(200);
  await rerender(<Playing session={note(one, [board.regions.findIndex((_, i) => !board.solution.includes(i))], true)} />);
  await later(COUNTED - 200 - 60);
  expect(counted()).toBe(from);
  await later(100);
  expect(counted()).toBe(from + 1);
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

test('with less movement nothing flies, and the order is the same', async () => {
  const { home, counted: at } = clockOf(true);
  const { rerender } = await render(<Playing still session={start(board)} />);
  await rerender(<Playing still session={place(start(board), right[0])} />);
  await later(home - 40);
  expect([counted(), arrive.mock.calls.length]).toEqual([from, 0]);
  await later(80);
  expect([counted(), arrive.mock.calls.length]).toEqual([from, 1]);
  await later(at - home);
  expect(counted()).toBe(from + 1);
});
