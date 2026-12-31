import { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';

const COUNT = 26;
/** Steps that never line up with each other: looks random, never clumps, and is the same every time. */
const spread = (i: number, by = 0.7549) => (i * by) % 1;

/** The board's own squares, falling once. */
export function Confetti() {
  return <View pointerEvents="none" aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>{Array.from({ length: COUNT }, (_, i) => <Piece key={i} i={i} />)}</View>;
}

function Piece({ i }: { i: number }) {
  const { regions, board } = useTheme();
  const { width, height } = useWindowDimensions();
  const down = useSharedValue(0);
  useEffect(() => {
    down.value = withDelay(spread(i, 0.5698) * motion.confetti.spread, withTiming(1, { duration: motion.confetti.fall, easing: Easing.in(Easing.quad) }));
  }, [down, i]);
  const size = 14 + spread(i, 0.4302) * 14;
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -40 + down.value * (height + 80) }, { translateX: Math.sin(down.value * 7 + i) * 18 }, { rotate: `${(i % 2 ? 1 : -1) * down.value * 300 + i * 40}deg` }] }));
  return <Animated.View style={[{ position: 'absolute', left: spread(i) * width - size / 2, width: size, height: size, borderRadius: size * Math.max(board.round, 0.1), backgroundColor: regions[i % regions.length].fill }, style]} />;
}
