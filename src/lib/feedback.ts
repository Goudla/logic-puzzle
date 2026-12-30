import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Moment, Theme } from '../theme';

const strength: Partial<Record<Moment, () => Promise<void>>> = {
  note: Haptics.selectionAsync,
  right: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  outOfLives: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  won: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

const players = new Map<number, AudioPlayer>();
let quietMode: Promise<void> | null = null;

/** Sound and vibration for a moment. Neither is ever needed to play, so neither may fail loudly. */
export function feel(moment: Moment, sounds: Theme['sounds'], on: { sound: boolean; vibration: boolean }): void {
  if (on.vibration && Platform.OS !== 'web') void strength[moment]?.().catch(() => undefined);
  const source = sounds[moment];
  if (!on.sound || source === undefined) return;
  try {
    // Other apps' music carries on, and the phone's silent switch is obeyed.
    quietMode ??= setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => undefined);
    let player = players.get(source);
    if (!player) players.set(source, (player = createAudioPlayer(source)));
    void player.seekTo(0).catch(() => undefined);
    player.play();
  } catch {
    // No sound, then.
  }
}
