import { Image } from 'expo-image';
import { type FunctionComponent, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import type { Mood } from './types';

const BEAT = 720;

/** A whole character from two pictures. It breathes while it sits, sleeps with its eyes shut, and dances from one side to the other when it is happy. */
export function fromPoses({ sit, jump, glad = sit, shade = true }: { sit: number; jump: number; /** On the ground, when it is happy. */ glad?: number; /** On the ground under it. */ shade?: boolean }): FunctionComponent<{ mood: Mood; size: number; still?: boolean }> {
  return function Body({ mood, size, still = false }) {
    const dancing = mood === 'happy' && !still;
    const [beat, setBeat] = useState(0);
    /** It turns round at the top of the hop. */
    const [side, setSide] = useState(1);
    const [up, setUp] = useState(false);
    const [height, squash] = [useSharedValue(0), useSharedValue(0)];

    useEffect(() => {
      if (still || dancing) return;
      squash.value = withRepeat(withSequence(withTiming(0.018, { duration: 1300, easing: Easing.inOut(Easing.quad) }), withTiming(-0.012, { duration: 1300, easing: Easing.inOut(Easing.quad) })), -1);
      return () => { cancelAnimation(squash); squash.value = 0; };
    }, [still, dancing, squash]);

    useEffect(() => {
      if (!dancing) return;
      // Down, off the ground, up, down again: the picture changes while the squash hides it.
      squash.value = withSequence(withTiming(0.06, { duration: 130 }), withTiming(-0.05, { duration: 90 }), withTiming(0, { duration: 180 }), withTiming(-0.03, { duration: 120 }), withTiming(0.06, { duration: 70 }), withTiming(0, { duration: 110 }));
      height.value = withSequence(withTiming(0, { duration: 130 }), withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }));
      const timers = [setTimeout(() => setUp(true), 150), setTimeout(() => setUp(false), 530), setTimeout(() => setSide((s) => -s), 330), setTimeout(() => setBeat((b) => b + 1), BEAT)];
      return () => timers.forEach(clearTimeout);
    }, [dancing, beat, height, squash]);

    const moving = useAnimatedStyle(() => ({ transform: [{ translateY: -height.value * size * 0.2 }, { scaleX: 1 + squash.value }, { scaleY: 1 - squash.value }] }));
    const ground = useAnimatedStyle(() => ({ opacity: 0.22 - height.value * 0.1, transform: [{ scaleX: 1 - height.value * 0.3 }] }));
    const flip = [{ scaleX: side }];
    const raised = up || (still && mood === 'happy') || mood === 'asleep';
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        {shade && <Animated.View style={[{ position: 'absolute', left: size * 0.16, right: size * 0.16, bottom: -size * 0.02, height: size * 0.09, borderRadius: '50%', backgroundColor: '#000000' }, ground]} />}
        <Animated.View style={[{ width: size, height: size, transformOrigin: '50% 98%' }, moving]}>
          {[...new Set([sit, glad, jump])].map((source) => <Image key={source} source={source} transition={0} style={{ position: 'absolute', width: size, height: size, opacity: source === (raised ? jump : mood === 'happy' ? glad : sit) ? 1 : 0, transform: flip }} />)}
        </Animated.View>
      </View>
    );
  };
}
