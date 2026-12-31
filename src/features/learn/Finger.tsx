import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';

const SIZE = 34;

/** A fingertip that shows on the board what to do: two quick taps, one tap, or a slide over a row of squares. */
export function Finger({ path, twice, cell, size, still }: { /** Points, and does not move. */ still: boolean; /** The squares it goes over. One is a tap. */ path: readonly number[]; twice: boolean; cell: number; /** Squares in a row. */ size: number }) {
  const { colours } = useTheme();
  const [x, y, press] = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  const line = path.join();
  useEffect(() => {
    const at = path.map((c) => [(c % size) * cell + cell / 2, Math.floor(c / size) * cell + cell / 2] as const);
    const { tap, slide, wait } = motion.show;
    const quick = { duration: tap, easing: Easing.inOut(Easing.quad) };
    x.value = at[0][0];
    y.value = at[0][1];
    if (still) return;
    if (at.length > 1) {
      const over = (axis: 0 | 1) => withRepeat(withDelay(wait, withSequence(withTiming(at[0][axis], { duration: tap }), ...at.slice(1).map((p) => withTiming(p[axis], { duration: slide, easing: Easing.linear })), withDelay(tap * 2, withTiming(at[0][axis], { duration: 0 })))), -1);
      x.value = over(0);
      y.value = over(1);
      press.value = withRepeat(withDelay(wait, withSequence(withTiming(1, quick), withDelay(slide * (at.length - 1), withTiming(0, quick)), withTiming(0, quick))), -1);
    } else press.value = withRepeat(withDelay(wait, withSequence(...Array.from({ length: twice ? 2 : 1 }, () => [withTiming(1, quick), withTiming(0, quick)]).flat())), -1);
  }, [line, twice, cell, size, still, x, y, press]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - SIZE / 2 }, { translateY: y.value - SIZE / 2 }, { scale: 1.18 - press.value * 0.22 }] }));
  return (
    <Animated.View testID="finger" pointerEvents="none" aria-hidden style={[{ position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE, transformOrigin: '50% 50%' }, style]}>
      <Svg width={SIZE * 1.5} height={SIZE * 2.1} viewBox="0 0 51 71" style={{ position: 'absolute', left: SIZE * 0.14, top: SIZE * 0.34 }}>
        <Path d="M3.5 13A9.5 9.5 0 0 1 21 5.6L47 45.5A14 14 0 0 1 24 62Z" fill={colours.key} stroke={colours.ink} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M7.6 11.8A5.4 5.4 0 0 1 17.4 7.8L21 13.4A5.8 5.8 0 0 1 11.2 19Z" fill={colours.action} stroke={colours.ink} strokeWidth={2} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}
