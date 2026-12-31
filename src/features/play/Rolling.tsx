import { memo, useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, type SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { digitsOf, turned } from './story';

const { story } = motion;
const [SIZE, HIGH, WIDE, LARGEST] = [22, 26, 12.4, 1.15];

/** A score that rolls to its new value like the numbers on an old counter, and gives a little when it gets there. Every digit has the same width, so nothing shakes. */
export function Rolling({ value, wait = story.score, roll = story.roll, still, colour, hot }: { value: number; /** Before it begins to roll. */ wait?: number; roll?: number; still: boolean; colour: string; /** While it grows, so that it is seen from the board. */ hot: string }) {
  const larger = Math.min(LARGEST, useWindowDimensions().fontScale);
  // The hundreds turn by themselves and first, and then the rest, as the points show them. So a child can read every number on the way.
  const [hundreds, rest, size] = [useSharedValue(0), useSharedValue(value), useSharedValue(1)];
  const goal = useRef({ hundreds: 0, rest: value });
  useEffect(() => {
    const { current: to } = goal;
    const more = value - (to.hundreds * 100 + to.rest);
    const by = Math.trunc(more / 100);
    to.hundreds += by;
    to.rest += more - by * 100;
    cancelAnimation(size);
    size.value = 1;
    if (still || more < 0) { hundreds.value = to.hundreds; rest.value = to.rest; return; }
    if (!more) return;
    // More that comes in half-way goes on from where it is. What is taken back goes at once.
    const first = by ? roll * 0.45 : 0;
    const easing = Easing.inOut(Easing.quad);
    hundreds.value = withDelay(wait, withTiming(to.hundreds, { duration: Math.max(1, first), easing }));
    rest.value = withDelay(wait + first, withTiming(to.rest, { duration: roll - first, easing }));
    size.value = withDelay(wait + roll, withSequence(withTiming(1.3, { duration: 80 }), withTiming(1, { duration: 170, easing: Easing.out(Easing.back(2)) })));
  }, [value, wait, roll, still, hundreds, rest, size]);
  const [warm, setWarm] = useState(false);
  const before = useRef(value);
  useEffect(() => {
    const up = value > before.current;
    before.current = value;
    setWarm(false);
    if (!up || still) return;
    const timers = [setTimeout(() => setWarm(true), wait), setTimeout(() => setWarm(false), wait + roll + 380)];
    return () => timers.forEach(clearTimeout);
  }, [value, wait, roll, still]);
  const giving = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  const count = digitsOf(value);
  return (
    <Animated.View aria-hidden testID="score" style={[{ flexDirection: 'row', height: HIGH * larger, overflow: 'visible' }, giving]}>
      {Array.from({ length: count }, (_, i) => count - 1 - i).map((place) => <Digit key={place} place={place} hundreds={hundreds} rest={rest} high={HIGH * larger} wide={WIDE * larger} colour={warm ? hot : colour} />)}
    </Animated.View>
  );
}

const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

const Digit = memo(function Digit({ place, hundreds, rest, high, wide, colour }: { place: number; hundreds: SharedValue<number>; rest: SharedValue<number>; high: number; wide: number; colour: string }) {
  const style = useAnimatedStyle(() => {
    const turns = turned(rest.value, hundreds.value, place);
    // A nought in front of the number isn't there yet.
    const there = place === 1 ? turns + hundreds.value * 10 : place ? turns : 1;
    return { opacity: Math.min(1, Math.max(0, there)), transform: [{ translateY: -(((turns % 10) + 10) % 10) * high }] };
  });
  return (
    <View style={{ width: wide, height: high, overflow: 'hidden' }}>
      <Animated.View style={style}>{STRIP.map((n, i) => <View key={i} style={{ height: high }}><Words kind="heading" as="text" maxScale={LARGEST} colour={colour} style={{ fontSize: SIZE, lineHeight: HIGH, width: wide * 1.6, marginLeft: -wide * 0.3, textAlign: 'center' }}>{n}</Words></View>)}</Animated.View>
    </View>
  );
});
