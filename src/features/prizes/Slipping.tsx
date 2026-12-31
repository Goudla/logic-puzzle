import { type ComponentRef, type ComponentType, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { create } from 'zustand';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';

type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
type Slip = { readonly id: string; readonly Draw: ComponentType<{ size: number }>; readonly from: Box; readonly to: string; /** It is where it belongs, so its place may show it. */ readonly landed?: boolean };

const useSlips = create<{ readonly all: readonly Slip[] }>(() => ({ all: [] }));
/** How long something that was earned still needs to get home. What else would move meanwhile lets it go first. */
export const goesFirst = () => (useSlips.getState().all.length ? motion.earned.slip + LOOK * 2 : 0);
/** Where things are on their way to. */
export const useComing = () => useSlips().all.filter((s) => !s.landed).map((s) => s.to);
/** Sends what was just earned over to where it is kept. The next screen may come up under it meanwhile. */
export const slip = (all: readonly Slip[]) => useSlips.setState({ all });

/** The way back to the home screen, for as long as that isn't in sight. */
export const WAY_HOME = 'way-home';
export const placeOf = (kind: string, n: number) => (kind === 'thing' ? `thing-${n}` : 'player');

const places = new Map<string, ComponentRef<typeof View>>();
const putters = new Map<string, (view: ComponentRef<typeof View> | null) => (() => void) | undefined>();
/** Marks a place where things are kept. Always the same function for the same name. */
export function keeps(name: string) {
  const known = putters.get(name);
  if (known) return known;
  const putter = (view: ComponentRef<typeof View> | null) => {
    if (!view) return undefined;
    places.set(name, view);
    return () => { if (places.get(name) === view) places.delete(name); };
  };
  putters.set(name, putter);
  return putter;
}
const find = (name: string) => new Promise<Box | null>((done) => { const view = places.get(name); if (view) view.measureInWindow((x, y, width, height) => done(width ? { x, y, width, height } : null)); else done(null); });

const LOOK = 60;
const TRIES = 16;

/** Over every screen. It never takes a finger and says nothing. */
export function Slipping() {
  const { all } = useSlips();
  return all.map((one) => <One key={one.id} {...one} />);
}

function One({ id, Draw, from, to }: Slip) {
  const [goal, setGoal] = useState<Box | null | undefined>(undefined);
  const { colours } = useTheme();
  const [part, ring] = [useSharedValue(0), useSharedValue(0)];
  // A new screen may still be sliding in. Only a place that stays put for a moment is the right one.
  useEffect(() => {
    let [gone, tries] = [false, 0];
    let last: Box | null = null;
    const look = async () => {
      const box = await find(to);
      if (gone) return;
      if (box && last && box.x === last.x && box.y === last.y) return setGoal(box);
      last = box;
      if (++tries > TRIES) return setGoal(null);
      timer = setTimeout(look, LOOK);
    };
    let timer = setTimeout(look, LOOK);
    return () => { gone = true; clearTimeout(timer); };
  }, [to]);
  useEffect(() => {
    if (goal === undefined) return;
    const duration = goal ? motion.earned.slip : motion.earned.away;
    part.value = withTiming(1, { duration, easing: Easing.inOut(Easing.quad) });
    if (goal) ring.value = withDelay(duration - 60, withTiming(1, { duration: motion.earned.ring, easing: Easing.out(Easing.quad) }));
    const landing = setTimeout(() => useSlips.setState((s) => ({ all: s.all.map((x) => (x.id === id ? { ...x, landed: true } : x)) })), duration - 80);
    const timer = setTimeout(() => useSlips.setState((s) => ({ all: s.all.filter((x) => x.id !== id) })), duration + (goal ? motion.earned.ring : 0) + 40);
    return () => { clearTimeout(landing); clearTimeout(timer); };
  }, [goal, part, ring, id]);
  const [x, y, size] = goal ? [goal.x + goal.width / 2 - from.x - from.width / 2, goal.y + goal.height / 2 - from.y - from.height / 2, Math.min(1.4, (goal.width * 0.8) / from.width)] : [0, 0, 0.6];
  const moving = useAnimatedStyle(() => ({
    opacity: Math.min(1, (1 - part.value) * (x || y ? 6 : 1)),
    transform: [{ translateX: x * part.value }, { translateY: y * part.value - Math.sin(part.value * Math.PI) * 30 }, { scale: 1 + (size - 1) * part.value }],
  }));
  // Where it goes in, a ring opens, so that a child sees which place that was.
  const ringing = useAnimatedStyle(() => ({ opacity: ring.value ? 1 - ring.value : 0, transform: [{ scale: 0.7 + 0.75 * ring.value }] }));
  const wide = goal ? Math.max(goal.width, goal.height) : 0;
  return (
    <>
      {goal && <Animated.View aria-hidden pointerEvents="none" style={[{ position: 'absolute', zIndex: 9, left: goal.x + (goal.width - wide) / 2, top: goal.y + (goal.height - wide) / 2, width: wide, height: wide, borderRadius: wide / 2, borderWidth: 5, borderColor: colours.action }, ringing]} />}
      <Animated.View testID="slipping" aria-hidden pointerEvents="none" style={[{ position: 'absolute', zIndex: 9, left: from.x, top: from.y, width: from.width, height: from.height, alignItems: 'center', justifyContent: 'center' }, moving]}><Draw size={from.width} /></Animated.View>
    </>
  );
}
