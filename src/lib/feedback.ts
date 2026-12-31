import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Moment, Theme } from '../theme';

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

function playerOf(source: number): AudioPlayer {
  const known = players.get(source);
  if (known) return known;
  // Other apps' music carries on, and the phone's silent switch is obeyed.
  quietMode ??= setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(nothing);
  const player = createAudioPlayer(source, { keepAudioSessionActive: true });
  player.addListener('playbackStatusUpdate', ({ didJustFinish }) => { if (didJustFinish) void rewind(player); });
  players.set(source, player);
  return player;
}

/** Loads the sounds before they are needed, so the first one is not late. */
export function warmUp(sounds: Theme['sounds']): void {
  try {
    Object.values(sounds).forEach(playerOf);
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
