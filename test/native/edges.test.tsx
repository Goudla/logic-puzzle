import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { renderRouter } from 'expo-router/testing-library';
import { usePlay } from '../../src/features/play/store';
import { measured } from './measure';

/** An iPhone with a home bar. */
const phone = { width: 390, height: 844, top: 47, bottom: 34 };
jest.mock('react-native-safe-area-context', () => ({ ...jest.requireActual<object>('react-native-safe-area-context'), useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }) }));
const before = Dimensions.get('window');
const wear = (width: number, height: number) => Dimensions.set({ window: { width, height, scale: 3, fontScale: 1 }, screen: { width, height, scale: 3, fontScale: 1 } });
beforeEach(async () => { wear(phone.width, phone.height); await AsyncStorage.setItem('progress.v1', JSON.stringify({ level: 20, score: 0, streak: 0, bestStreak: 0, days: {}, seenRules: true, met: ['hint', 'ruleOut', 'placeOne', 'undo'], settings: { sound: false, vibration: false, patterns: true, noteAround: false, lessMovement: true } })); });
afterEach(async () => { wear(before.width, before.height); await AsyncStorage.clear(); });

type Shown = Parameters<typeof measured>[0];
const look = () => measured(screen.container as unknown as Shown, phone);

/** What is as wide as the screen lies exactly on it, from one edge to the other. */
const onTheScreen = (all: Awaited<ReturnType<typeof look>>) => {
  const wide = all.filter(({ width, height }) => Math.abs(width - phone.width) < 1 && height > 0);
  expect(wide.length).toBeGreaterThan(3);
  expect(wide.filter(({ x }) => Math.abs(x) > 0.5)).toEqual([]);
};

test.each(['/', '/play/20', '/learn', '/daily', '/me', '/contest', '/settings', '/players', '/about'])('on a phone nothing that is as wide as the screen stands beside it: %s', async (page) => {
  await renderRouter('./src/app', { initialUrl: page });
  await screen.findAllByRole('button');
  onTheScreen(await look());
});

test('on a phone the finish covers the whole screen, down to the home bar and behind it', async () => {
  await renderRouter('./src/app', { initialUrl: '/play/20' });
  await screen.findByTestId('board');
  await act(async () => { const { session, place } = usePlay.getState(); session!.board.solution.forEach((c) => { if (!session!.board.givens.includes(c)) place(c); }); });
  await screen.findByTestId('finish', {}, { timeout: 8000 });
  const all = await look();
  onTheScreen(all);
  const finish = all.find(({ name }) => name === 'finish')!;
  expect(finish).toMatchObject({ x: 0, y: phone.top, width: phone.width, height: phone.height - phone.top - phone.bottom });
  const lowest = Math.max(...all.filter(({ x, width }) => x <= 0 && x + width >= phone.width).map(({ y, height }) => y + height));
  expect(lowest).toBeGreaterThanOrEqual(phone.height);
});
