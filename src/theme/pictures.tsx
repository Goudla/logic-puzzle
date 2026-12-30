import { Image } from 'expo-image';
import type { ComponentType } from 'react';
import { View } from 'react-native';

/**
 * A character made of ready pictures, one for each mood. All moods stay mounted and only one shows,
 * so a change of mood never flickers while a picture loads.
 */
export function fromPictures<M extends string>(pictures: Readonly<Record<M, number>>): ComponentType<{ mood: M; size: number }> {
  const moods = Object.keys(pictures) as M[];
  return function Character({ mood, size }) {
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        {moods.map((m) => <Image key={m} source={pictures[m]} contentFit="contain" transition={0} style={{ position: 'absolute', width: size, height: size, opacity: m === mood ? 1 : 0 }} />)}
      </View>
    );
  };
}
