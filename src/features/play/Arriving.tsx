import { type ReactNode, createContext, useContext, useEffect, useRef, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';

const { parts } = motion;
/** Whether everything is to be there now, because of less movement or an impatient finger. */
type How = 'inTurn' | 'hurried' | 'still';
const Arriving = createContext<How>('still');
export const ArrivingAs = Arriving.Provider;

/** One part of a screen that arrives in parts. It has its place from the start, so nothing is pushed around. With `pops` it grows out of its middle instead of rising. */
export function Part({ at, pops = false, waits = false, children, style }: { at: number; pops?: boolean; /** Something to press: it takes a finger from the moment it can be seen, and not before. */ waits?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const how = useContext(Arriving);
  const there = useSharedValue(how === 'still' ? 1 : 0);
  useEffect(() => {
    if (how === 'still') there.value = 1;
    else if (how === 'hurried') there.value = withTiming(1, { duration: parts.hurry });
    else there.value = withDelay(at, withTiming(1, { duration: parts.rise, easing: Easing.out(Easing.quad) }));
  }, [how, at, there]);
  // The tap that brings everything in is not meant for a button that wasn't there yet, and neither is the one right after it.
  const [reached, calm] = [useReached(at), useAfter(how === 'hurried', motion.guard)];
  // Once it takes a finger it goes on taking it. The press itself hurries the rest, and must not take its own button away.
  const live = useRef(false);
  if (reached && (how !== 'hurried' || calm)) live.current = true;
  const seen = live.current;
  const arriving = useAnimatedStyle(() => ({ opacity: Math.min(1, there.value * 1.6), transform: pops ? [{ scale: 0.4 + 0.6 * there.value + 0.22 * Math.sin(there.value * Math.PI) }] : [{ translateY: (1 - there.value) * 16 }] }));
  return <Animated.View pointerEvents={waits && !seen ? 'none' : 'box-none'} style={[style, arriving]}>{children}</Animated.View>;
}

/** True from this moment of the arrival on. */
export function useReached(at: number): boolean {
  const how = useContext(Arriving);
  const [now, setNow] = useState(false);
  useEffect(() => {
    if (how !== 'inTurn') return;
    const timer = setTimeout(() => setNow(true), at);
    return () => clearTimeout(timer);
  }, [how, at]);
  return now || how !== 'inTurn';
}

const FRAMES = 14;

/** Goes from nought to one in small steps from this moment on, for a number that counts up. */
export function useCount(at: number, takes: number = parts.count): number {
  const begun = useReached(at);
  const how = useContext(Arriving);
  const [step, setStep] = useState(0);
  const running = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => {
    if (!begun || how !== 'inTurn') return;
    running.current = setInterval(() => setStep((s) => { if (s + 1 >= FRAMES) clearInterval(running.current); return Math.min(FRAMES, s + 1); }), takes / FRAMES);
    return () => clearInterval(running.current);
  }, [begun, how, takes]);
  return how === 'inTurn' ? 1 - (1 - step / FRAMES) ** 2 : 1;
}
