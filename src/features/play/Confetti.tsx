import { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { spread } from '../../ui/Embers';
import { motion } from '../../ui/motion';

/** Scraps of the board's lands, falling once. */
export function Confetti({ count = 26 }: { count?: number }) {
  return <View pointerEvents="none" aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>{Array.from({ length: count }, (_, i) => <Piece key={i} i={i} />)}</View>;
}

function Piece({ i }: { i: number }) {
  const { regions, Scrap } = useTheme();
  const { width, height } = useWindowDimensions();
  const down = useSharedValue(0);
  useEffect(() => {
    down.value = withDelay(spread(i, 0.5698) * motion.confetti.spread, withTiming(1, { duration: motion.confetti.fall, easing: Easing.in(Easing.quad) }));
  }, [down, i]);
  const size = 18 + spread(i, 0.4302) * 14;
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -40 + down.value * (height + 80) }, { translateX: Math.sin(down.value * 7 + i) * 18 }, { rotate: `${(i % 2 ? 1 : -1) * down.value * 300 + i * 40}deg` }] }));
  return <Animated.View style={[{ position: 'absolute', left: spread(i) * width - size / 2, width: size, height: size }, style]}><Scrap region={i % regions.length} i={i} size={size} /></Animated.View>;
}
