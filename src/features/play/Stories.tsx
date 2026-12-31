import { type ComponentRef, memo, useEffect, useRef } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, ReduceMotion, type SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Board } from '../../engine/board';
import { useTheme } from '../../theme';
import { spread } from '../../ui/Embers';
import { Life } from '../../ui/Icon';
import { Lettering } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { type Flight, type Point, type Story, at, beginAt, ease, edgeOf, plan } from './story';
import { OVER, type Places } from './use-stories';

const { story } = motion;
/** More than anyone can place while the first one is still being told. They are drawn once and used again. */
const TELLERS = 4;
const SCRAPS = 7;
const LIGHTS = 12;
const TRAIL = 3;
const EMBER = 40;
/** What a run adds stands a little smaller beside the points. */
const SMALLER = 0.82;
/** And the run's fire between the two. */
const FIRE = 0.85;

type Edge = ReturnType<typeof edgeOf>;
/** Where everything of one story is, on this layer. */
type Stage = { readonly cell: number; readonly middle: Point; readonly board: Point; readonly points: Point; readonly flight: Flight | null; readonly room: number; readonly edge: Edge };
const NO_EDGE: Edge = { x: [], y: [], length: 0 };
const NOWHERE: Stage = { edge: NO_EDGE, room: 0, cell: 0, middle: { x: 0, y: 0 }, board: { x: 0, y: 0 }, points: { x: 0, y: 0 }, flight: null };
type Play = { readonly time: SharedValue<number>; readonly stage: SharedValue<Stage>; readonly few: SharedValue<boolean> };

/** The layer over the whole screen on which a success is told. It never takes a finger, and says nothing to a screen reader. */
export const Stories = memo(function Stories({ stories, hidden, board, places, still }: { stories: readonly Story[]; /** A mistake has the word. The count still goes on. */ hidden: boolean; board: Board; places: Places; still: boolean }) {
  const here = useRef<ComponentRef<typeof View>>(null);
  const few = useSharedValue(false);
  const several = stories.length > 1;
  useEffect(() => { few.value = several; }, [few, several]);
  return (
    <View ref={here} collapsable={false} pointerEvents="none" aria-hidden testID="stories" style={{ position: 'absolute', inset: 0, zIndex: 3, overflow: 'hidden', opacity: hidden ? 0 : 1 }}>
      {Array.from({ length: TELLERS }, (_, i) => <Teller key={i} story={stories.findLast((s) => s.place % TELLERS === i) ?? null} board={board} places={places} here={here} still={still} few={few} />)}
    </View>
  );
});

const measured = (view: ComponentRef<typeof View> | null) => new Promise<Point | null>((done) => { if (view) view.measureInWindow((x, y) => done({ x, y })); else done(null); });

/** One clock runs through the whole story, and every part reads from it where it is. */
const Teller = memo(function Teller({ story: told, board, places, here, still, few }: { story: Story | null; /** Others are being told as well, so each one has a little less to it. */ few: SharedValue<boolean>; board: Board; places: Places; here: React.RefObject<ComponentRef<typeof View> | null>; still: boolean }) {
  const { board: { cut }, colours, life, Scrap } = useTheme();
  const screen = useWindowDimensions();
  const time = useSharedValue(-1);
  const stage = useSharedValue(NOWHERE);
  const last = useRef<Story | null>(null);
  // What it told last stays drawn, out of sight, so that the next one only has to move it.
  if (told) last.current = told;
  const { region, points, more } = last.current ?? { region: 0, points: 0, more: 0 };
  const size = Math.min(34, Math.max(24, (Math.min(screen.width, screen.height) / board.size) * 0.62));
  const wide = (text: string) => (text.length * 0.5 * size + 8) * Math.min(1.15, screen.fontScale);

  useEffect(() => {
    if (!told) { cancelAnimation(time); time.value = -1; return; }
    let gone = false;
    // The clock starts with the tap, and what has to be measured is ready before the piece has come down.
    stage.value = NOWHERE;
    time.value = 0;
    time.value = withTiming(OVER, { duration: OVER, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    void Promise.all([measured(here.current), places.find('board'), places.find(`mark-${told.region}`)]).then(([origin, whole, marker]) => {
      if (gone || !origin || !whole) return;
      const inside = { ...whole, x: whole.x - origin.x, y: whole.y - origin.y };
      const cell = whole.width / board.size;
      const middle = { x: inside.x + ((told.cell % board.size) + 0.5) * cell, y: inside.y + (Math.floor(told.cell / board.size) + 0.5) * cell };
      const words = { width: wide(`+${told.points - told.more}`) + (told.more ? wide(`+${told.more}`) * SMALLER + size * FIRE : 0), height: size * 1.2 * Math.min(1.15, screen.fontScale) };
      const { points, left, flight } = plan(told.cell, told.others, board.size, inside, marker && { ...marker, x: marker.x - origin.x, y: marker.y - origin.y }, screen, words);
      stage.value = {
        cell, middle, board: inside, points, flight,
        // At the left of its square the first number stands right beside it, and makes room when the second one comes.
        room: left && told.more ? wide(`+${told.more}`) * SMALLER + size * FIRE : 0,
        edge: cut ? beginAt(edgeOf(cut(board.size, (c) => board.regions[c] === told.region), 100), { x: ((told.cell % board.size) + 0.5) * 100, y: (Math.floor(told.cell / board.size) + 0.5) * 100 }) : NO_EDGE,
      };
    });
    return () => { gone = true; };
  }, [told]);

  const play = { time, stage, few };
  return (
    // Kept, but out of the way of the phone's drawing while there is nothing to tell.
    <View style={{ position: 'absolute', inset: 0, display: told ? 'flex' : 'none' }}>
      {!still && Array.from({ length: LIGHTS }, (_, i) => <Light key={`l${i}`} i={i} colour={i % (LIGHTS / 2) < 3 ? colours.life : colours.action} {...play} />)}
      {!still && Array.from({ length: SCRAPS }, (_, i) => <Bit key={`s${i}`} i={i} {...play}><Scrap region={region} i={i} size={16} /></Bit>)}
      {points > 0 && (
        <Points still={still} {...play}>
          <Lettering size={size} rounds={8} fill={colours.key}>{`+${points - more}`}</Lettering>
          {more > 0 && <Extra still={still} {...play}><Glowing size={size * FIRE} path={life} hot={colours.life} heart={colours.action} light={colours.key} ink={colours.ink} /><Lettering size={size * SMALLER} rounds={8} fill={colours.key}>{`+${more}`}</Lettering></Extra>}
        </Points>
      )}
      {!still && Array.from({ length: TRAIL + 1 }, (_, i) => TRAIL - i).map((i) => <Ember key={`e${i}`} behind={i} {...play}>{i ? <Life path={life} full size={EMBER} colour={i % 2 ? colours.action : colours.life} edge={colours.ink} /> : <Glowing path={life} hot={colours.life} heart={colours.action} light={colours.key} ink={colours.ink} />}</Ember>)}
    </View>
  );
});

/** Two lights that set out from the piece, run round the region's own edge both ways and meet on the far side. Each has a tail of smaller ones. */
const Light = memo(function Light({ i, colour, time, stage, few }: Play & { i: number; colour: string }) {
  const behind = i % (LIGHTS / 2);
  const back = i >= LIGHTS / 2;
  const size = 14 - behind * 1.5;
  const style = useAnimatedStyle(() => {
    const { cell, board, edge } = stage.value;
    if (few.value && behind > 2) return { opacity: 0 };
    const part = (time.value - story.land) / story.ring - (behind * 10 * 100) / Math.max(1, edge.length * cell);
    if (part <= 0 || part >= 1 || !cell || edge.x.length < 2) return { opacity: 0 };
    const along = (back ? 1 - part / 2 : part / 2) * (edge.x.length - 1);
    const [from, share] = [Math.floor(along), along % 1];
    const [x, y] = [edge.x[from] + (edge.x[from + 1] - edge.x[from]) * share, edge.y[from] + (edge.y[from + 1] - edge.y[from]) * share];
    return { opacity: (1 - behind / (LIGHTS / 2 + 1)) * Math.min(1, (1 - part) * 5), transform: [{ translateX: board.x + (x * cell) / 100 - size / 2 }, { translateY: board.y + (y * cell) / 100 - size / 2 }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: colour }, style]} />;
});

/** A bit of the map, thrown up where the piece came down. */
function Bit({ i, time, stage, children }: Play & { i: number; children: React.ReactNode }) {
  const way = (i / SCRAPS) * Math.PI * 2 + spread(i) * 0.7;
  const far = 0.62 + spread(i, 0.43) * 0.42;
  const style = useAnimatedStyle(() => {
    const part = (time.value - story.land) / (story.burst * (0.75 + spread(i, 0.31) * 0.25));
    const { cell, middle } = stage.value;
    if (part <= 0 || part >= 1 || !cell) return { opacity: 0 };
    const out = 1 - (1 - part) ** 3;
    return {
      opacity: Math.min(1, (1 - part) * 3),
      transform: [
        { translateX: middle.x - 8 + Math.cos(way) * (0.55 + 0.6 * out) * cell * far },
        { translateY: middle.y - 8 + cell * 0.2 + Math.sin(way) * (0.55 + 0.6 * out) * cell * far * 0.6 - Math.sin(part * Math.PI) * cell * 0.5 + part * part * cell * 0.42 },
        { rotate: `${(spread(i, 0.61) - 0.5) * 420 * part}deg` },
        { scale: (cell / 48) * (1 - part * 0.35) },
      ],
    };
  });
  return <Animated.View style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}

/** A life that is alight: pale round the outside, so that it shows on any piece it passes, and golden inside. */
const Glowing = ({ size = EMBER, path, hot, heart, light, ink }: { size?: number; path: string; hot: string; heart: string; light: string; ink: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d={path} fill={light} stroke={light} strokeWidth={6} strokeLinejoin="round" />
    <Path d={path} fill={hot} stroke={ink} strokeWidth={1.7} strokeLinejoin="round" />
    <Path d={path} fill={heart} transform="translate(12 19.6) scale(0.5) translate(-12 -20)" />
  </Svg>
);

/** The success itself, on its way to the key. What follows it is smaller and goes out sooner. */
function Ember({ behind, time, stage, few, children }: Play & { behind: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const part = (time.value - story.ember - behind * 34) / story.flight;
    const { flight } = stage.value;
    if (part <= 0 || part >= 1 || !flight || (few.value && behind > 1)) return { opacity: 0 };
    const eased = ease(part);
    const where = at(flight, eased);
    const sway = Math.sin(part * 10 + behind) * 5 * (1 - part);
    const large = (behind ? 0.82 - behind * 0.13 : 1) * Math.min(1, 0.2 + part * 2.8) * (1 - 0.4 * Math.max(0, (part - 0.7) / 0.3));
    return { opacity: behind ? (1 - behind / (TRAIL + 2)) * Math.min(1, (1 - part) * 4) : 1, transform: [{ translateX: where.x - EMBER / 2 + sway }, { translateY: where.y - EMBER / 2 }, { rotate: `${Math.sin(part * 8) * 14 * (1 - part)}deg` }, { scale: large }] };
  });
  return <Animated.View style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}

/** What it was worth, at the square where it was earned. */
function Points({ still, time, stage, few, children }: Play & { still: boolean; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    // They stay till the praise says why they were more. With quick pieces they make room for the next ones.
    const read = few.value ? story.short : story.read;
    const [since, left] = [time.value - story.points, story.points + read - time.value];
    const { cell, points, room } = stage.value;
    if (since <= 0 || left <= 0 || !cell) return { opacity: 0 };
    const opacity = Math.min(1, since / 90, left / 170);
    if (still) return { opacity, transform: [{ translateX: points.x }, { translateY: points.y }, { scale: 1 }] };
    const pop = since < 130 ? 0.5 + (since / 130) * 0.62 : 1 + 0.12 * Math.max(0, 1 - (since - 130) / 130);
    const aside = room * (1 - Math.min(1, Math.max(0, (since - story.more) / 120)));
    return { opacity, transform: [{ translateX: points.x + aside }, { translateY: points.y + 12 * (1 - Math.min(1, since / 220)) - (since / story.read) * 9 }, { scale: pop }] };
  });
  return <Animated.View testID="points" style={[{ position: 'absolute', opacity: 0, flexDirection: 'row', alignItems: 'flex-end' }, style]}>{children}</Animated.View>;
}

/** What the run has added, a moment later and with the run's own fire beside it. */
function Extra({ still, time, children }: Pick<Play, 'time'> & { still: boolean; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const since = time.value - story.points - story.more;
    if (still) return { opacity: 1, transform: [{ scale: 1 }] };
    if (since <= 0) return { opacity: 0, transform: [{ scale: 0.4 }] };
    return { opacity: 1, transform: [{ scale: since < 120 ? 0.4 + (since / 120) * 0.8 : 1 + 0.2 * Math.max(0, 1 - (since - 120) / 130) }] };
  });
  return <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', marginLeft: -1, transformOrigin: '0% 80%' }, style]}>{children}</Animated.View>;
}
