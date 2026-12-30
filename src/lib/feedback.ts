import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { Moment } from '../theme';

const strength: Partial<Record<Moment, () => Promise<void>>> = {
  note: Haptics.selectionAsync,
  right: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  outOfLives: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  won: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

/** A buzz to go with a moment, on phones that can. */
export function buzz(moment: Moment): void {
  if (Platform.OS !== 'web') void strength[moment]?.().catch(() => undefined);
}
