import type { ComponentType } from 'react';
import { View } from 'react-native';
import type { SceneProps, Theme } from './types';

/** The simplest home scene: the character in the middle of an empty stage. */
export const alone = (Hero: Theme['Hero']): ComponentType<SceneProps> => function Alone({ mood, ending, width, top, height, still }) {
  const size = Math.min(340, width * 0.8, Math.max(150, height - 20));
  return <View style={{ position: 'absolute', left: (width - size) / 2, top: top + (height - size) / 2 }}><Hero mood={mood} ending={ending} size={size} still={still} /></View>;
};
