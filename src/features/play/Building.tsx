import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import type { GroundPart } from '../../theme/ground';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import { CORNER } from './Key';

const { build } = motion;
/** `no`: everything simply is there. `soon`: the screen is still being put up, and nothing starts before it has been drawn. `quick`: a finger was faster, and what is still to come comes at once. */
type Now = 'no' | 'soon' | 'on' | 'quick';
const Building = createContext<Now>('no');
export const Builds = Building.Provider;
/** How long the whole of it takes. */
export const BUILT = build.glow + build.glows;
/** When a region has come so far that something can stand on it. */
export const landed = (turn: number) => build.wave + turn * build.spread + build.rise * 0.6;

/** A board that nobody has touched builds itself in front of the player. It can be played from the first moment, and the first finger finishes the rest. */
export function useBuild(what: unknown, fresh: boolean, still: boolean, acted: boolean, /** Whether the board itself is on the screen yet. */ put = true): { readonly now: Now; /** Every region is up. */ readonly stands: boolean; hurry(): void } {
  const [touched, setTouched] = useState<unknown>(null);
  // Decided once for each board, however it looks later.
  const starts = useMemo(() => !!what && fresh, [what]);
  const drawn = useDrawn(starts && put);
  const [over, up] = [useAfter(drawn, BUILT), useAfter(drawn, build.wave + build.spread + build.rise)];
  const quick = acted || touched === what;
  const cut = useAfter(starts && quick, build.quick);
  const now = !starts || still || over || cut ? 'no' : quick ? 'quick' : drawn ? 'on' : 'soon';
  const hurry = useCallback(() => { if (starts) setTouched(what); }, [starts, what]);
  return { now, stands: now === 'no' || now === 'quick' || up, hurry };
}

/** Two frames on, what is new has been drawn. On a slow phone the first one is long, and the start would be lost in it. */
function useDrawn(on: boolean): boolean {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!on) return setDrawn(false);
    let next = requestAnimationFrame(() => { next = requestAnimationFrame(() => setDrawn(true)); });
    return () => cancelAnimationFrame(next);
  }, [on]);
  return drawn;
}

/** One part of the screen in its turn. It fades in where it stands, and a region also grows. */
export function Comes({ at, takes = build.fade, grows = false, first = false, style, children }: { /** Starts with the screen, before the board is there. */ first?: boolean; at: number; takes?: number; grows?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const now = useContext(Building);
  const part = useSharedValue(now === 'on' || now === 'soon' ? 0 : 1);
  useEffect(() => {
    if (now === 'soon' && !first) return;
    // What came first isn't sent for twice.
    if (now === 'on' && first) return;
    part.value = now === 'on' || now === 'soon' ? withDelay(at, withTiming(1, { duration: takes, easing: grows ? Easing.out(Easing.back(0.8)) : Easing.out(Easing.quad) })) : now === 'quick' ? withTiming(1, { duration: build.quick }) : 1;
  }, [now, at, takes, grows, first, part]);
  const coming = useAnimatedStyle(() => ({ opacity: Math.min(1, part.value * (grows ? 5 : 1)), transform: [{ scale: grows ? 0.12 + 0.88 * part.value : 1 }] }));
  return <Animated.View style={[style, coming]}>{children}</Animated.View>;
}

/** When the regions are all there, and what holds them together comes. */
export const JOINS = build.wave + build.spread + build.rise * 0.6;

/** What the ground of a board is made of: regions from corner to corner, and what holds them together after that. */
export const GroundComes: GroundPart = ({ turn, style, children }) =>
  <Comes at={turn === undefined ? JOINS : build.wave + turn * build.spread} takes={turn === undefined ? build.join : build.rise} grows={turn !== undefined} style={[style, { pointerEvents: 'none' }]}>{children}</Comes>;

/** Lights up once round what it lies over, so that the eye ends there. */
export function Glows() {
  const { colours, shape } = useTheme();
  const now = useContext(Building);
  const light = useSharedValue(0);
  useEffect(() => { light.value = now === 'on' ? withDelay(build.glow, withSequence(withTiming(1, { duration: build.glows * 0.35, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: build.glows * 0.65 }))) : withTiming(0, { duration: build.quick }); }, [now, light]);
  const glowing = useAnimatedStyle(() => ({ opacity: light.value }));
  if (now === 'no') return null;
  const [wide, near] = [9, 4];
  return (
    <Animated.View testID="building" aria-hidden pointerEvents="none" style={[{ position: 'absolute', inset: 0 }, glowing]}>
      <View style={{ position: 'absolute', inset: -wide, borderRadius: CORNER + wide, borderWidth: wide, borderColor: colours.action, opacity: 0.35 }} />
      <View style={{ position: 'absolute', inset: -near, borderRadius: CORNER + near, borderWidth: near + shape.edge, borderColor: colours.action }} />
    </Animated.View>
  );
}
