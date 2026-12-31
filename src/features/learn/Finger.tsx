import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';

const SIZE = 34;
const RING = 50;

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
  const ring = useAnimatedStyle(() => ({ opacity: press.value, transform: [{ translateX: x.value - RING / 2 }, { translateY: y.value - RING / 2 }, { scale: 0.7 + press.value * 0.3 }] }));
  return (
    <>
    {path.length > 1 && <Trail path={path} cell={cell} size={size} />}
    {/* One ring for a tap, and two for a tap that comes twice. */}
    {path.length < 2 && <Animated.View pointerEvents="none" aria-hidden style={[{ position: 'absolute', left: 0, top: 0, width: RING, height: RING, borderRadius: RING / 2, borderWidth: 3.5, borderColor: colours.point, alignItems: 'center', justifyContent: 'center' }, ring]}>
      {twice && <View style={{ width: RING * 0.66, height: RING * 0.66, borderRadius: RING, borderWidth: 3.5, borderColor: colours.point }} />}
    </Animated.View>}
    <Animated.View testID="finger" pointerEvents="none" aria-hidden style={[{ position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE, transformOrigin: '50% 50%' }, style]}>
      <Svg width={SIZE * 1.9} height={SIZE * 2.2} viewBox="0 0 60 70" style={{ position: 'absolute', left: SIZE * -0.1, top: SIZE * 0.42 }}>
        <Path d="M12 36V11A7 7 0 0 1 26 11V29C27 25 36 25 37 30C39 27 46 28 47 33C49 31 56 32 56 38V49C56 60 48 67 38 67H32C24 67 19 63 15 57L5 43C2 37 8 32 12 36Z" fill={colours.key} stroke={colours.ink} strokeWidth={3.4} strokeLinejoin="round" />
        <Path d="M12 36L15 41M37 30V38M47 33V39M26 29V38" fill="none" stroke={colours.ink} strokeWidth={2.8} strokeLinecap="round" />
      </Svg>
    </Animated.View>
    </>
  );
}

/** The way of the finger over the squares, with an arrow at its end. */
function Trail({ path, cell, size }: { path: readonly number[]; cell: number; size: number }) {
  const { colours } = useTheme();
  const at = path.map((c) => [(c % size) * cell + cell / 2, Math.floor(c / size) * cell + cell / 2] as const);
  const [[ax, ay], [bx, by]] = [at.at(-2)!, at.at(-1)!];
  const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  // Its tip goes on past the hand.
  const [tx, ty] = [bx + Math.sign(bx - ax) * cell * 0.3, by + Math.sign(by - ay) * cell * 0.3];
  const line = `M${at.map(([x, y]) => `${x} ${y}`).join('L')}L${tx} ${ty}`;
  return (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 0, top: 0 }}>
      <Svg width={size * cell} height={size * cell}>
        {[{ stroke: colours.ink, strokeWidth: 10 }, { stroke: colours.point, strokeWidth: 5 }].map((ink) => (
          <G key={ink.strokeWidth} {...ink} fill="none" strokeLinecap="round" strokeLinejoin="round"><Path d={line} /><Path d="M-12 -11L0 0L-12 11" transform={`translate(${tx} ${ty}) rotate(${turn})`} /></G>
        ))}
      </Svg>
    </View>
  );
}
