import { type ReactNode, memo, useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { Easing, type SharedValue, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Session } from '../../engine/session';
import { useTheme } from '../../theme';
import { spread } from '../../ui/Embers';
import { Life } from '../../ui/Icon';
import { motion } from '../../ui/motion';

/** How warm a run of so many makes the edge: not at all, a little, more, and burning. */
export const heatOf = (run: number) => (run >= 7 ? 3 : run >= 5 ? 2 : run >= 3 ? 1 : 0);
const BURNS = 3;
/** How far it reaches outside the board, in points. */
const OUT = 26;
const FLAME = 34;

const { warm } = motion;

type Props = { session: Session; width: number; /** It is simply there, at its low glow, for as long as the run lasts. */ still?: boolean };
type Colour = 'action' | 'life';

/** Rings round the edge, the innermost first, each a little wider than the one before. More heat brings in more of them: it grows wider and never fades into the sea. */
const RINGS: readonly { readonly wide: number; readonly colour: Colour; /** The heat at which it begins to show, and at which it is all there. */ readonly from: number; readonly to: number }[] = [
  { wide: 19, colour: 'action', from: 0, to: 0.5 },
  { wide: 28, colour: 'action', from: 0.5, to: 1 },
  { wide: 34, colour: 'life', from: 1, to: 2 },
  { wide: 42, colour: 'life', from: 2, to: 3 },
];
/** High when the piece lands, low while its ember flies, and high again when the praise for it comes. */
const { flames } = warm;
const BURNING = motion.story.land + warm.rise + flames.hold + flames.fall + flames.low + warm.rise + flames.high + flames.fall;

/** What stays between one piece and the next, for as long as the run lasts: a line, a wider one, and one with fire round it. */
const LOW = [0, 0.5, 1.3, 2];

/** Flares up once for each right piece of a run, falls back to a low glow within a second, and goes out with a mistake. One that comes while it is up only keeps it up, so it never flickers. */
function useHeat({ event, run, turn }: Session, low: readonly number[], still: boolean) {
  const level = heatOf(run);
  const rest = low[level];
  const heat = useSharedValue(rest);
  useEffect(() => {
    if (event.kind === 'note' || event.kind === 'clear') return;
    if (still) { heat.value = rest; return; }
    const flares = (event.kind === 'right' || event.kind === 'won') && !event.helped && level > 0;
    heat.value = flares
      ? withDelay(motion.story.land, withSequence(withTiming(level, { duration: warm.rise }), withTiming(level, { duration: warm.hold }), withTiming(rest, { duration: warm.fall, easing: Easing.inOut(Easing.quad) })))
      : withTiming(rest, { duration: warm.cool });
  }, [turn, still]);
  return heat;
}

function useBurn({ event, run, turn }: Session) {
  const burn = useSharedValue(0);
  useEffect(() => {
    if (event.kind === 'note' || event.kind === 'clear') return;
    const to = (level: number, duration: number) => withTiming(level * BURNS, { duration });
    burn.value = (event.kind === 'right' || event.kind === 'won') && !event.helped && heatOf(run) >= BURNS
      ? withDelay(motion.story.land, withSequence(to(1, warm.rise), to(1, flames.hold), to(0.42, flames.fall), to(0.42, flames.low), to(0.9, warm.rise), to(0.9, flames.high), to(0, flames.fall)))
      : to(0, warm.cool);
  }, [turn]);
  return burn;
}

/** Lies under the board and shows round its edge. */
export const Warmth = memo(function Warmth({ session, width, still = false }: Props) {
  const heat = useHeat(session, LOW, still);
  return <View pointerEvents="none" aria-hidden testID="warmth">{RINGS.map((ring) => <Ring key={ring.wide} {...ring} heat={heat} size={session.board.size} width={width} />).reverse()}</View>;
});

const Ring = memo(function Ring({ wide, colour, from, to, heat, size, width }: (typeof RINGS)[number] & { heat: SharedValue<number>; size: number; width: number }) {
  const { colours, board: { cut } } = useTheme();
  const showing = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (heat.value - from) / (to - from))) }));
  const across = width + OUT * 2;
  const drawn = { fill: 'none', stroke: colours[colour], strokeLinejoin: 'round' } as const;
  return (
    <Animated.View style={[{ position: 'absolute', left: -OUT, top: -OUT, width: across, height: across }, showing]}>
      <Svg width={across} height={across}>
        {cut
          ? <Path {...drawn} d={cut(size, () => true)} transform={`translate(${OUT} ${OUT}) scale(${width / size / 100})`} strokeWidth={(wide * size * 100) / width} />
          : <Rect {...drawn} x={OUT} y={OUT} width={width} height={width} rx={6} strokeWidth={wide} />}
      </Svg>
    </Animated.View>
  );
});

/** Flames that lick up over the board's edge while a long run is hot. Fire goes up, so they stand along the foot and lean out at the sides, and no two stand alike. */
export const Flames = memo(function Flames({ session, width }: Props) {
  const burn = useBurn(session);
  // Time goes on only while it burns, so nothing has to run while the board is cool.
  const time = useSharedValue(0);
  const until = useRef(0);
  const hot = heatOf(session.run) >= BURNS;
  useEffect(() => {
    const long = BURNING;
    if (hot) time.value = withTiming((until.current += long), { duration: long, easing: Easing.linear });
  }, [session.turn, hot, time]);
  return <Fire burn={burn} time={time} width={width} />;
});

const Fire = memo(function Fire({ burn, time, width }: { burn: SharedValue<number>; time: SharedValue<number>; width: number }) {
  const { colours, life } = useTheme();
  const count = Math.round(width / 38);
  const all = [
    ...Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5) / count) * width + (spread(i, 0.31) - 0.5) * 20, y: width + 15, lean: 0, small: 1 })),
    ...[0.14, 0.38, 0.62, 0.86].flatMap((y, i) => [{ x: 3, y: (y + spread(i, 0.31) * 0.07) * width, lean: -14, small: 0.78 }, { x: width - 3, y: (y + spread(i, 0.61) * 0.07) * width, lean: 14, small: 0.78 }]),
  ];
  return <View pointerEvents="none" aria-hidden testID="flames">{all.map((f, i) => <Flame key={i} i={i} {...f} burn={burn} time={time}><Life path={life} full size={FLAME} colour={i % 3 === 1 ? colours.action : colours.life} edge={colours.ink} /></Flame>)}</View>;
});

function Flame({ i, x, y, lean, small, burn, time, children }: { i: number; x: number; y: number; lean: number; small: number; burn: SharedValue<number>; time: SharedValue<number>; children: ReactNode }) {
  const [phase, tall] = [spread(i) * 6.28, (0.6 + spread(i, 0.43) * 0.7) * small];
  const style = useAnimatedStyle(() => {
    const hot = burn.value / BURNS;
    const lick = Math.sin(time.value / 90 + phase);
    return { opacity: Math.min(1, hot * 1.6), transform: [{ rotate: `${lean + lick * 7}deg` }, { scaleX: tall * hot }, { scaleY: tall * hot * (1 + lick * 0.16) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: x - FLAME / 2, top: y - FLAME * 0.9, transformOrigin: '50% 90%' }, style]}>{children}</Animated.View>;
}
