import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import { goesFirst } from '../prizes/Slipping';

/** Room for the coast, which is drawn a little outside the board. */
const COAST = 12;
const ROLL = 15;

/** A fresh board unrolls like a map. It is all there from the start, under a cover that rolls away, so the first tap works at once and hurries the rest. */
export function Unrolling({ width, fresh, hurry }: { width: number; /** Only a board that nobody has touched. */ fresh: boolean; hurry: boolean }) {
  const { colours } = useTheme();
  const [rolled] = useState(fresh);
  const { open, hurry: quick } = motion.unroll;
  const [wait] = useState(() => motion.unroll.wait + Math.max(Platform.OS === 'web' ? 0 : motion.screens, goesFirst()));
  const [part, thick] = [useSharedValue(0), useSharedValue(1)];
  const slow = useAfter(rolled, wait + open + 160);
  const soon = useAfter(rolled && hurry, quick);
  useEffect(() => {
    part.value = hurry ? withTiming(1, { duration: quick }) : withDelay(wait, withTiming(1, { duration: open, easing: Easing.bezier(0.35, 0.1, 0.3, 1) }));
    // The roll gets thinner as there is less on it.
    thick.value = hurry ? withTiming(0, { duration: quick }) : withDelay(wait, withTiming(0, { duration: open + 120, easing: Easing.in(Easing.cubic) }));
  }, [hurry, part, thick, wait, open, quick]);
  const side = width + COAST * 2;
  const rolling = useAnimatedStyle(() => ({ transform: [{ translateY: part.value * (side + ROLL) }] }));
  const thinning = useAnimatedStyle(() => ({ opacity: Math.min(1, thick.value * 5), transform: [{ scaleY: 0.45 + 0.55 * thick.value }] }));
  if (!rolled || slow || soon) return null;
  return (
    <View testID="unrolling" aria-hidden pointerEvents="none" style={{ position: 'absolute', left: -COAST, top: -COAST, width: side, height: side, overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 0, height: side + ROLL }, rolling]}>
        <View style={{ flex: 1, backgroundColor: colours.table }} />
        <Animated.View style={[{ position: 'absolute', left: 2, right: 2, top: -ROLL / 2, height: ROLL, borderRadius: ROLL / 2, borderWidth: 2.5, borderColor: colours.tray, backgroundColor: colours.key }, thinning]} />
      </Animated.View>
    </View>
  );
}
