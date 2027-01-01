import { afterEach, expect, jest, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect } from 'react';
import { AccessibilityInfo, DeviceEventEmitter, Linking, Platform, Share } from 'react-native';
import { renderRouter } from 'expo-router/testing-library';
import { today } from '../../src/content/boards';
import { usePlay } from '../../src/features/play/store';
import { usePlayers } from '../../src/features/players/store';
import { useProgress } from '../../src/features/progress';
import { BUILT, useBuild } from '../../src/features/play/Building';
import { themes } from '../../src/theme';
import { motion } from '../../src/ui/motion';
import { touch } from './finger';

afterEach(async () => { await AsyncStorage.clear(); usePlayers.setState({ now: '1', list: [{ id: '1', name: '', face: 0, frame: 0, contest: null, best: [], over: null }] }); });

/** A player who is past the lesson. */
const taught = () => AsyncStorage.setItem('progress.v1', JSON.stringify({ level: 3, score: 0, streak: 0, bestStreak: 0, days: {}, seenRules: true, settings: { sound: true, vibration: true, patterns: true, noteAround: false, lessMovement: false } }));

/** A player far enough on for everything to be open. */
const far = (over = {}) => AsyncStorage.setItem('progress.v1', JSON.stringify({ level: 20, score: 0, streak: 0, bestStreak: 0, days: {}, played: ['2027-01-04', '2027-01-06'], seenRules: true, met: ['hint', 'ruleOut', 'placeOne'], settings: { sound: true, vibration: true, patterns: true, noteAround: false, lessMovement: false }, ...over }));

test('a new player is taught first, and two taps land the first piece', async () => {
  await renderRouter('./src/app', { initialUrl: '/play/1' });
  const cell = (await screen.findByTestId('board')).props.style.width / 4;
  expect(screen.getByLabelText('Step 1 of 9')).toBeTruthy();
  const first = [{ x: cell * 1.5, y: cell / 2 }];
  await touch(first);
  await touch(first);
  expect(screen.getByTestId('cell-1').props.accessibilityLabel).toMatch(new RegExp(`, ${themes.map.words.en.piece}$`));
});

test('slow double taps are allowed for in the lesson after two misses, and change nothing on the boards', async () => {
  await renderRouter('./src/app', { initialUrl: '/learn' });
  const cell = (await screen.findByTestId('board')).props.style.width / 4;
  const slowly = () => act(async () => { jest.advanceTimersByTime(600); });
  for (let n = 0; n < 3; n++) { await touch([{ x: cell * 1.5, y: cell / 2 }]); await slowly(); }
  expect(screen.getByTestId('cell-1').props.accessibilityLabel).toMatch(new RegExp(`, ${themes.map.words.en.piece}$`));
  expect(useProgress.getState().settings.slowerTaps).toBe(false);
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

test('no screen slides in from the side', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/' });
  const { router } = require('expo-router') as typeof import('expo-router');
  for (const page of ['/play/3', '/learn', `/daily/${today()}`, '/daily', '/me', '/settings', '/about'] as const) await act(async () => router.push(page));
  const all = screen.container.queryAll((part) => part.props.stackAnimation !== undefined);
  expect(all.length).toBeGreaterThan(1);
  for (const one of all) expect(one.props).toMatchObject({ stackAnimation: 'fade', transitionDuration: motion.screens });
});

test('a board that was read ahead is there without a wait, so nothing stays empty after the tap', async () => {
  const slot = { kind: 'level', n: 20 } as const;
  const { prepare, open } = usePlay.getState();
  await prepare(slot);
  void open(slot, 8);
  expect(usePlay.getState()).toMatchObject({ slot, session: { turn: 0 } });
  // It is read once. What is on the phone by then counts the next time.
  const again = open(slot, 8);
  expect(usePlay.getState().session).toBeNull();
  await again;
  expect(usePlay.getState().session).not.toBeNull();
});

test('a board stops building itself in time, and at once when a finger comes', async () => {
  const board = {};
  const now: string[] = [];
  let finger = () => {};
  function Shows() { const { now: is, hurry } = useBuild(board, true, false, false); useEffect(() => { now.push(is); finger = hurry; }); return null; }
  const after = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
  await render(<Shows />);
  await after(40);
  await after(BUILT - 60);
  expect(now.at(-1)).toBe('on');
  await after(60);
  expect(now.at(-1)).toBe('no');
  await screen.unmount();
  await render(<Shows key="again" />);
  expect(now.at(-1)).toBe('soon');
  await act(async () => finger());
  expect(now.at(-1)).toBe('quick');
  await after(motion.build.quick);
  expect(now.at(-1)).toBe('no');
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


test('new things on the home screen come one at a time', async () => {
  const seen: [number, boolean[]][] = [];
  for (const level of [1, 3, 4, 11, 14]) {
    await far({ level });
    const view = await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByRole('button', { name: /^Play/ });
    seen.push([level, [!!screen.queryByLabelText(/days? to the treasure/), !!screen.queryByRole('button', { name: /^You/ }), !screen.getByRole('button', { name: /^Daily/ }).props.accessibilityState.disabled, !!screen.queryByRole('button', { name: /^Contest/ })]]);
    await view.unmount();
  }
  expect(seen).toEqual([[1, [false, false, false, false]], [3, [true, false, false, false]], [4, [true, true, false, false]], [11, [true, true, true, false]], [14, [true, true, true, true]]]);
});

test('a face that was earned can be worn, and one that was not says how to get it', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/me' });
  await fireEvent.press(await screen.findByRole('radio', { name: `${themes.map.words.en.prizes.faces[3]}, new` }));
  expect(usePlayers.getState().list[0].face).toBe(3);
  expect(screen.getByLabelText(/not yet\. Win 30 levels: 19 of 30$/)).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Your name, if you like'), 'Pip');
  expect(usePlayers.getState().list[0].name).toBe('Pip');
});

test('a second player is added, dressed and sent home to a fresh start', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/players' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Add a player' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Add' }));
  expect(await screen.findByLabelText('Your name, if you like')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(await screen.findByRole('button', { name: /^Play Level 1/ })).toBeTruthy();
  expect(useProgress.getState().level).toBe(1);
});

test('a contest starts on a press and says what the table holds', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/contest' });
  expect(await screen.findByText(/Nobody else is in it/)).toBeTruthy();
  expect(usePlayers.getState().list[0].contest).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Start my 24 hours' }));
  expect(usePlayers.getState().list[0].contest).toMatchObject({ points: 0, grown: 0 });
  expect(await screen.findByRole('header', { name: /^Level 20/ })).toBeTruthy();
});

test('a player is deleted only behind a sum, and their name goes with them', async () => {
  await far();
  usePlayers.setState({ now: '2', list: [{ id: '1', name: '', face: 0, frame: 0, contest: null, best: [], over: null }, { id: '2', name: 'Pip', face: 1, frame: 0, contest: null, best: [], over: null }] });
  await AsyncStorage.setItem('players.v1', JSON.stringify({ now: '2', list: usePlayers.getState().list }));
  await renderRouter('./src/app', { initialUrl: '/players' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Delete Pip' }));
  const button = () => screen.getByRole('button', { name: 'Delete' });
  expect(button().props.accessibilityState.disabled).toBe(true);
  const sum = screen.getByLabelText(/^\d+ times \d+$/);
  const [a, b] = sum.props.accessibilityLabel.split(' times ').map(Number);
  await fireEvent.changeText(sum, String(a * b));
  await fireEvent.press(button());
  expect(usePlayers.getState()).toMatchObject({ now: '1', list: [{ id: '1' }] });
});

test('what was new belongs to the player who looked, also after changing players from there', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/me' });
  await screen.findByLabelText('Your name, if you like');
  expect(useProgress.getState().seen).toContain('face3');
  const { playAsNew } = require('../../src/features/progress') as typeof import('../../src/features/progress');
  await act(async () => playAsNew());
  expect(useProgress.getState().seen).toEqual([]);
  expect(screen.getByLabelText('Your name, if you like').props.value).toBe('');
});

test('with a screen reader on, a finished step of the lesson waits for a button', async () => {
  const on = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
  await renderRouter('./src/app', { initialUrl: '/learn' });
  await fireEvent(await screen.findByTestId('cell-1'), 'accessibilityAction', { nativeEvent: { actionName: 'place' } });
  await act(async () => { jest.advanceTimersByTime(9000); });
  expect(screen.getByLabelText('Step 1 of 9')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Next step' }));
  expect(screen.getByLabelText('Step 2 of 9')).toBeTruthy();
  on.mockRestore();
});

/** Does the sum that stands before anything a child shouldn't do alone. */
async function sum() {
  const box = screen.getByLabelText(/^\d+ times \d+$/);
  const [a, b] = box.props.accessibilityLabel.split(' times ').map(Number);
  await fireEvent.changeText(box, String(a * b));
}

test('a language is picked by its own name, changes every screen at once, and can be found again', async () => {
  await far();
  await renderRouter('./src/app', { initialUrl: '/settings' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Language, English' }));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Français' }));
  expect(await screen.findByRole('header', { name: 'Langue' })).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Français' }).props.accessibilityState.checked).toBe(true);
  expect(useProgress.getState().settings.language).toBe('fr');
  await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
  expect(await screen.findByRole('header', { name: 'Language' })).toBeTruthy();
});

test('sharing and feedback stand behind the sum, and nothing leaves before it', async () => {
  await far();
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  const page = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await renderRouter('./src/app', { initialUrl: '/settings' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Tell a friend' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
  expect(share).not.toHaveBeenCalled();
  await sum();
  await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
  // The question closes first.
  await act(async () => { jest.advanceTimersByTime(600); });
  expect(share).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Send feedback' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Open the page' }));
  expect(page).not.toHaveBeenCalled();
  await sum();
  await fireEvent.press(screen.getByRole('button', { name: 'Open the page' }));
  expect(page).toHaveBeenCalledWith(expect.stringMatching(/^https:\/\/github\.com\/.*issues\/new$/));
  share.mockRestore(); page.mockRestore();
});

test('a finished daily is shared as a date and a time, and never says where anything goes', () => {
  const words = themes.map.words.en;
  for (const flawless of [true, false]) expect(words.share.daily('9 March', '2:23', flawless)).not.toMatch(/row|column|land|hint \d/i);
  expect(words.share.daily('9 March', '2:23', true)).toContain('2:23');
});

test('about shows the version, what is kept private, and every licence', async () => {
  await renderRouter('./src/app', { initialUrl: '/about' });
  expect(await screen.findByText(/^Version \d/)).toBeTruthy();
  expect(screen.getByText(/nothing leaves this device unless a grown-up shares it/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Licences' }));
  expect((await screen.findAllByText(/SIL Open Font License/)).length).toBeGreaterThan(0);
});

test('a wrong sum says so and brings another, and the right one makes the way on the strong button', async () => {
  // Always 9 times 19, so the answer has three digits.
  const chance = jest.spyOn(Math, 'random').mockReturnValue(0.99);
  await far();
  await renderRouter('./src/app', { initialUrl: '/settings' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Tell a friend' }));
  const box = () => screen.getByLabelText(/^\d+ times \d+$/);
  await fireEvent.changeText(box(), '999');
  expect(screen.getByText('Not quite. Here is another one.')).toBeTruthy();
  expect(box().props.value).toBe('');
  // One that is too short to be told apart while typing is answered on a press.
  await fireEvent.changeText(box(), '11');
  expect(screen.queryByText('Not quite. Here is another one.')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
  expect(screen.getByText('Not quite. Here is another one.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Share' }).props.accessibilityState.disabled).toBe(true);
  await sum();
  expect(screen.getByRole('button', { name: 'Share' }).props.accessibilityState.disabled).toBe(false);
  chance.mockRestore();
});
