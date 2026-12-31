import { type ReactNode, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import type { Row } from './contest';

/** Where each player's running contest stood in the table when they last looked. It is forgotten when the app closes, because a climb is only worth showing while it is fresh. */
const seen = new Map<string, number>();

/** Where the player's row is now, and how many places it has gone up since they last looked. Shown once: the next look starts from here. */
export function useClimb(rows: readonly Row[], player: string, still: boolean): { readonly now: number; readonly by: number; /** It has arrived, or had nowhere to go. Until then every row keeps the number of the place it is leaving. */ readonly there: boolean } {
  const now = rows.findIndex((r) => r.player === player && r.start === null);
  const [by] = useState(() => Math.max(0, now < 0 ? 0 : (seen.get(player) ?? now) - now));
  useEffect(() => { if (now < 0) seen.delete(player); else seen.set(player, now); }, [now, player]);
  const there = useAfter(true, by && !still ? motion.climb.wait + takes(by) * 0.8 : 0);
  return { now, by, there: there || !by || still };
}

const takes = (places: number) => Math.min(motion.climb.most, motion.climb.each * (places + 1));

/** A row that comes from the place it had before, `from` rows further down, or up when it is less than nought. */
export function Climbing({ from, gap, still, children }: { from: number; gap: number; still: boolean; children: ReactNode }) {
  const [high, setHigh] = useState(0);
  const moves = !still && from !== 0;
  const away = useSharedValue(moves ? 1 : 0);
  useEffect(() => {
    if (!moves || !high) return;
    const { wait, each } = motion.climb;
    away.value = withDelay(wait, withTiming(0, { duration: from > 0 ? takes(from) : each * 2, easing: Easing.inOut(Easing.cubic) }));
  }, [moves, high, from, away]);
  // What it passes goes pale for a moment, so that two rows of words never mix.
  const climbing = useAnimatedStyle(() => ({ opacity: from < 0 ? 1 - 0.75 * Math.sin(away.value * Math.PI) : 1, transform: [{ translateY: away.value * from * (high + gap) }, { scale: 1 + (from > 0 ? 0.04 * Math.min(1, away.value * 4) : 0) }] }));
  return <Animated.View style={[{ zIndex: from > 0 ? 1 : 0 }, climbing]}><View onLayout={moves ? ({ nativeEvent }) => setHigh(nativeEvent.layout.height) : undefined}>{children}</View></Animated.View>;
}
