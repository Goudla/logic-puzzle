import { afterEach, expect, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform } from 'react-native';
import { renderRouter } from 'expo-router/testing-library';
import { today } from '../../src/content/boards';
import { usePlay } from '../../src/features/play/store';
import { touch } from './finger';

afterEach(() => AsyncStorage.clear());

test('a new player can tap the first board while the lesson is showing', async () => {
  await renderRouter('./src/app', { initialUrl: '/play/1' });
  const { width } = (await screen.findByTestId('board')).props.style;
  const cell = width / usePlay.getState().session!.board.size;
  await touch([{ x: cell / 2, y: cell / 2 }]);
  expect(usePlay.getState().session!.cells[0]).toBe('n');
});

// Android has no such swipe, so there this can't fail.
test.each(['/play/1', `/daily/${today()}`])('a swipe across the screen never leaves a board: %s', async (page) => {
  await renderRouter('./src/app', { initialUrl: page });
  await screen.findByTestId('board');
  const [front] = screen.container.queryAll((part) => part.props.gestureEnabled !== undefined);
  expect(front.props.gestureEnabled).toBe(false);
});

test('a back swipe that starts as a drag across the board is let go once', async () => {
  if (Platform.OS !== 'android') return;
  await renderRouter('./src/app', { initialUrl: '/' });
  const { router } = require('expo-router') as typeof import('expo-router');
  await act(async () => router.push('/play/1'));
  await screen.findByTestId('board');
  const back = () => act(async () => DeviceEventEmitter.emit('hardwareBackPress'));
  await touch([{ x: 5, y: 20 }]);
  await back();
  expect(screen.queryByTestId('board')).toBeTruthy();
  await back();
  expect(screen.queryByTestId('board')).toBeNull();
});
