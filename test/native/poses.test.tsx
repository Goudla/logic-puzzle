import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Hop } from '../../src/features/play/Board';
import { themes } from '../../src/theme';
import { motion } from '../../src/ui/motion';

const { gather, up, down, high, falls, landed } = motion.hop;
const later = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

const step = () => screen.getByTestId('step').props.children;
const Hopping = ({ times }: { times: number }) => <Hop high={9} times={times} after={100}>{(at) => <Text testID="step">{at ?? 'none'}</Text>}</Hop>;

test('a hop is told in drawn steps, each at its own moment, and ends on the ground', async () => {
  await render(<Hopping times={2} />);
  const seen = [step()];
  for (const ms of [100, gather, high, falls - high]) { await later(ms + (seen.length === 1 ? 1 : 0)); seen.push(step()); }
  expect(seen).toEqual(['none', 'gather', 'rising', 'top', 'falling']);
  // The ground of the first hop is where the second one gathers.
  await later(up + down - falls);
  expect(step()).toBe('gather');
  await later(gather + up + down);
  expect(step()).toBe('landed');
  await later(landed);
  expect(step()).toBe('none');
});

test('a hop that is called off leaves no step behind', async () => {
  const { rerender } = await render(<Hopping times={3} />);
  await later(100 + gather + 20);
  expect(step()).toBe('rising');
  await rerender(<Hopping times={0} />);
  expect(step()).toBe('none');
  await later(3000);
  expect(step()).toBe('none');
});

/** How far its second sheet is slid, in pictures, or null while the first one shows. */
const second = () => {
  const [, more] = screen.root!.queryAll((n) => !!n.props.source, {}).map((n) => Object.assign({}, ...[n.props.style].flat(9)));
  return more.top === 0 ? Math.round(-more.left / 50) : null;
};

test('a calm piece breathes in and out, in two drawings', async () => {
  // The third of what a calm one can do.
  jest.spyOn(Math, 'random').mockReturnValue(0.4);
  const Piece = themes.map.Piece;
  await render(<Piece mood="calm" size={50} />);
  expect(second()).toBe(null);
  await later(700 + 600 + 20);
  expect(second()).toBe(5);
  await later(620);
  expect(second()).toBe(6);
  await later(560);
  expect(second()).toBe(null);
});
