import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { Life } from './Icon';
import { motion } from './motion';

/** Steps that never line up with each other: looks random, never clumps, and is the same every time. */
export function spread(i: number, by = 0.7549) {
  'worklet';
  return (i * by) % 1;
}

/** The shape of a life, small and glowing, drifting up from the foot of its box. It marks what is hard. */
export function Embers({ count, width, height, again = false, brisk = false }: { count: number; width: number; height: number; /** Goes on for as long as it shows. */ again?: boolean; /** Over in two seconds. */ brisk?: boolean }) {
  return <View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden' }}>{Array.from({ length: count }, (_, i) => <Ember key={i} i={i} width={width} height={height} again={again} brisk={brisk} />)}</View>;
}

function Ember({ i, width, height, again, brisk }: { i: number; width: number; height: number; again: boolean; brisk: boolean }) {
  const { colours, life } = useTheme();
  const up = useSharedValue(0);
  useEffect(() => {
    const { rise: takes, spread: over } = motion.embers[brisk ? 'brisk' : 'slow'];
    const rise = withTiming(1, { duration: takes * (0.8 + spread(i, 0.43) * 0.5), easing: Easing.out(Easing.quad) });
    up.value = withDelay(spread(i, 0.5698) * over, again ? withRepeat(rise, -1) : rise);
  }, [up, i, again, brisk]);
  const size = 22 + spread(i, 0.4302) * 22;
  const style = useAnimatedStyle(() => ({ opacity: up.value === 0 ? 0 : Math.min(1, (1 - up.value) * 9), transform: [{ translateY: -up.value * height * (0.55 + spread(i, 0.31) * 0.45) }, { translateX: Math.sin(up.value * 6 + i) * 14 }, { scale: 1 - up.value * 0.4 }] }));
  return <Animated.View style={[{ position: 'absolute', bottom: -size, left: 6 + spread(i) * (width - size - 12) }, style]}><Life path={life} full size={size} colour={i % 3 ? colours.life : colours.key} edge={colours.ink} /></Animated.View>;
}
