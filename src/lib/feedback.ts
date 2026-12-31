import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Moment, Theme, Utterance } from '../theme';

const strength: Record<Moment, () => Promise<void>> = {
  pass: Haptics.selectionAsync,
  note: Haptics.selectionAsync,
  clear: Haptics.selectionAsync,
  undo: Haptics.selectionAsync,
  right: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  outOfLives: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  won: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

const players = new Map<number, AudioPlayer>();
let quietMode: Promise<void> | null = null;

const nothing = () => undefined;
// Without the zeros an iPhone may stop anywhere it likes, and these sounds are shorter than a second.
const rewind = (player: AudioPlayer) => player.seekTo(0, 0, 0).catch(nothing);

/** Other apps' music carries on, and the phone's silent switch is obeyed. */
export const obeySwitch = () => (quietMode ??= setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(nothing));

function playerOf(source: number): AudioPlayer {
  const known = players.get(source);
  if (known) return known;
  void obeySwitch();
  const player = createAudioPlayer(source, { keepAudioSessionActive: true });
  player.addListener('playbackStatusUpdate', ({ didJustFinish }) => { if (didJustFinish) void rewind(player); });
  players.set(source, player);
  return player;
}

/** Loads sounds before they are needed, so the first one is not late. */
export function warmUp(sounds: readonly number[]): void {
  try {
    sounds.forEach(playerOf);
  } catch {
    // No sound, then.
  }
}

/** Sound and vibration for a moment. Neither is ever needed to play, so neither may fail loudly. */
export function feel(moment: Moment, sounds: Theme['sounds'], on: { sound: boolean; vibration: boolean }): void {
  if (on.vibration && Platform.OS !== 'web') void strength[moment]().catch(nothing);
  const source = sounds[moment];
  if (on.sound && source !== undefined) void play(source);
}

const said = new Map<readonly number[], number>();

/** The character makes a noise, and never the same one twice running if it has another. It comes just after the sound of the moment, so the two don't cover each other. */
export function utter(what: Utterance, voice: Theme['voice'], on: { voice: boolean }): void {
  const noises = voice[what];
  if (!on.voice || !noises?.length) return;
  const last = said.get(noises) ?? -1;
  const pick = (last + 1 + Math.floor(Math.random() * Math.max(1, noises.length - 1))) % noises.length;
  said.set(noises, pick);
  setTimeout(() => void play(noises[pick]), what === 'look' ? 0 : 130);
}

/** An ember touches the key: the lightest tap there is, just before the count and its note. */
export function touchDown(on: { vibration: boolean }): void {
  if (on.vibration && Platform.OS !== 'web') void Haptics.selectionAsync().catch(nothing);
}

/** The count goes up: a light tap, and the next note of the board's tune. */
export function arrive(nth: number, tune: readonly number[], on: { sound: boolean; vibration: boolean }): void {
  if (on.vibration && Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(nothing);
  const note = tune[Math.min(nth, tune.length) - 1];
  if (on.sound && note !== undefined) void play(note);
}

async function play(source: number): Promise<void> {
  try {
    const player = playerOf(source);
    // A phone plays from where the sound stopped. Told to play before it is back at the start, it plays nothing.
    if (player.currentTime > 0) await rewind(player);
    player.play();
  } catch {
    // No sound, then.
  }
}
