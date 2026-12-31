import { afterEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform } from 'react-native';
import { renderRouter } from 'expo-router/testing-library';
import { today } from '../../src/content/boards';
import { useProgress } from '../../src/features/progress';
import { themes } from '../../src/theme';
import { touch } from './finger';

afterEach(() => AsyncStorage.clear());

/** A player who is past the lesson. */
const taught = () => AsyncStorage.setItem('progress.v1', JSON.stringify({ level: 3, score: 0, streak: 0, bestStreak: 0, days: {}, seenRules: true, settings: { sound: true, vibration: true, patterns: true, noteAround: false, lessMovement: false } }));

test('a new player is taught first, and two taps land the first piece', async () => {
  await renderRouter('./src/app', { initialUrl: '/play/1' });
  const cell = (await screen.findByTestId('board')).props.style.width / 4;
  expect(screen.getByLabelText('Step 1 of 8')).toBeTruthy();
  const first = [{ x: cell * 1.5, y: cell / 2 }];
  await touch(first);
  await touch(first);
  expect(screen.getByTestId('cell-1').props.accessibilityLabel).toMatch(new RegExp(`, ${themes.map.words.piece.one}$`));
});

test('slow double taps are allowed for after two misses, and from then on', async () => {
  await renderRouter('./src/app', { initialUrl: '/learn' });
  const cell = (await screen.findByTestId('board')).props.style.width / 4;
  const slowly = () => act(async () => { jest.advanceTimersByTime(600); });
  for (let n = 0; n < 3; n++) { await touch([{ x: cell * 1.5, y: cell / 2 }]); await slowly(); }
  expect(screen.getByTestId('cell-1').props.accessibilityLabel).toMatch(new RegExp(`, ${themes.map.words.piece.one}$`));
  expect(useProgress.getState().settings.slowTaps).toBe(true);
});

test('skipping the lesson opens level 1', async () => {
  await renderRouter('./src/app', { initialUrl: '/learn' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip' }));
  expect(await screen.findByRole('header', { name: 'Level 1' })).toBeTruthy();
});

// Android has no such swipe, so there this can't fail.
test.each(['/play/3', '/learn', `/daily/${today()}`])('a swipe across the screen never leaves a board: %s', async (page) => {
  await taught();
  await renderRouter('./src/app', { initialUrl: page });
  await screen.findByTestId('board');
  const [front] = screen.container.queryAll((part) => part.props.gestureEnabled !== undefined);
  expect(front.props.gestureEnabled).toBe(false);
});

test('a back swipe that starts as a drag across the board is let go once', async () => {
  if (Platform.OS !== 'android') return;
  await taught();
  await renderRouter('./src/app', { initialUrl: '/' });
  const { router } = require('expo-router') as typeof import('expo-router');
  await act(async () => router.push('/play/3'));
  await screen.findByTestId('board');
  const back = () => act(async () => DeviceEventEmitter.emit('hardwareBackPress'));
  await touch([{ x: 5, y: 20 }]);
  await back();
  expect(screen.queryByTestId('board')).toBeTruthy();
  await back();
  expect(screen.queryByTestId('board')).toBeNull();
});
