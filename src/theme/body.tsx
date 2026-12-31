import { Image } from 'expo-image';
import { type FunctionComponent, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import type { Mood } from './types';

const BEAT = 720;

/** A whole character from two pictures. It breathes while it sits, and dances from one side to the other when it is happy. */
export function fromPoses({ sit, jump, shade = true }: { sit: number; jump: number; /** On the ground under it. */ shade?: boolean }): FunctionComponent<{ mood: Mood; size: number; still?: boolean }> {
  return function Body({ mood, size, still = false }) {
    const dancing = mood === 'happy' && !still;
    const [beat, setBeat] = useState(0);
    const [up, setUp] = useState(false);
    const [height, squash] = [useSharedValue(0), useSharedValue(0)];

    useEffect(() => {
      if (still || dancing) return;
      squash.value = withRepeat(withSequence(withTiming(0.018, { duration: 1300, easing: Easing.inOut(Easing.quad) }), withTiming(-0.012, { duration: 1300, easing: Easing.inOut(Easing.quad) })), -1);
    }, [still, dancing, squash]);

    useEffect(() => {
      if (!dancing) return;
      // Down, off the ground, up, down again: the picture changes while the squash hides it.
      squash.value = withSequence(withTiming(0.16, { duration: 130 }), withTiming(-0.1, { duration: 90 }), withTiming(0, { duration: 180 }), withTiming(-0.06, { duration: 120 }), withTiming(0.14, { duration: 70 }), withTiming(0, { duration: 110 }));
      height.value = withSequence(withTiming(0, { duration: 130 }), withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }));
      const timers = [setTimeout(() => setUp(true), 150), setTimeout(() => setUp(false), 530), setTimeout(() => setBeat((b) => b + 1), BEAT)];
      return () => timers.forEach(clearTimeout);
    }, [dancing, beat, height, squash]);

    const moving = useAnimatedStyle(() => ({ transform: [{ translateY: -height.value * size * 0.2 }, { scaleX: 1 + squash.value }, { scaleY: 1 - squash.value }] }));
    const ground = useAnimatedStyle(() => ({ opacity: 0.22 - height.value * 0.1, transform: [{ scaleX: 1 - height.value * 0.3 }] }));
    const flip = [{ scaleX: beat % 2 ? -1 : 1 }];
    const raised = up || (still && mood === 'happy');
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        {shade && <Animated.View style={[{ position: 'absolute', left: size * 0.16, right: size * 0.16, bottom: -size * 0.02, height: size * 0.09, borderRadius: '50%', backgroundColor: '#000000' }, ground]} />}
        <Animated.View style={[{ width: size, height: size, transformOrigin: '50% 98%' }, moving]}>
          {[[sit, !raised], [jump, raised]].map(([source, shown]) => <Image key={String(source)} source={source as number} transition={0} style={{ position: 'absolute', width: size, height: size, opacity: shown ? 1 : 0, transform: flip }} />)}
        </Animated.View>
      </View>
    );
  };
}
