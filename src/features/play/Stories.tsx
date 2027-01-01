import { type ComponentRef, memo, useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, ReduceMotion, type SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Board } from '../../engine/board';
import { useTheme } from '../../theme';
import { spread } from '../../ui/Embers';
import { Lettering, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { type Flight, POP, type Point, type Story, at, ease, plan, sizeOf } from './story';
import { type Places, clockOf } from './use-stories';

const { story } = motion;
const { leaves: LEAVES, home: HOME } = clockOf(false);
/** More than anyone can place while the first one is still being told. They are drawn once and used again. */
const TELLERS = 4;
const SCRAPS = 7;
const TRAIL = 5;
const EMBER = 44;
const SHARDS = 5;
const SHARD = 15;
/** The ring is drawn this large and then sized, so that it stays sharp. */
const RING = 96;
/** Where everything of one story is, on this layer. */
type Stage = { readonly cell: number; readonly middle: Point; readonly points: Point; readonly flight: Flight | null };
const NOWHERE: Stage = { cell: 0, middle: { x: 0, y: 0 }, points: { x: 0, y: 0 }, flight: null };
type Play = { readonly time: SharedValue<number>; readonly stage: SharedValue<Stage> };

/** The layer over the whole screen on which a success is told. It never takes a finger, and says nothing to a screen reader. */
export const Stories = memo(function Stories({ stories, hidden, board, places, still }: { stories: readonly Story[]; /** A mistake has the word. The count still goes on. */ hidden: boolean; board: Board; places: Places; still: boolean }) {
  const here = useRef<ComponentRef<typeof View>>(null);
  return (
    <View ref={here} collapsable={false} pointerEvents="none" aria-hidden testID="stories" style={{ position: 'absolute', inset: 0, zIndex: 3, overflow: 'hidden', opacity: hidden ? 0 : 1 }}>
      {Array.from({ length: TELLERS }, (_, i) => stories.findLast((s) => s.place % TELLERS === i) ?? null).map((story, i) => <Teller key={i} story={story} early={!!story && story !== stories.at(-1)} board={board} places={places} here={here} still={still} />)}
    </View>
  );
});

const measured = (view: ComponentRef<typeof View> | null) => new Promise<Point | null>((done) => { if (view) view.measureInWindow((x, y) => done({ x, y })); else done(null); });

/** One clock runs through the whole story, and every part reads from it where it is. */
const Teller = memo(function Teller({ story: told, board, places, here, still, early }: { story: Story | null; /** The next one has landed. The number makes room for its number, and the marker breaks. */ early: boolean; board: Board; places: Places; here: React.RefObject<ComponentRef<typeof View> | null>; still: boolean }) {
  const { colours, regions, mark: { Bit: Mark }, words, Scrap } = useTheme();
  const screen = useWindowDimensions();
  const time = useSharedValue(-1);
  const stage = useSharedValue(NOWHERE);
  const { next, over } = clockOf(still);
  const began = useRef(0);
  const last = useRef<Story | null>(null);
  // What it told last stays drawn, out of sight, so that the next one only has to move it.
  if (told) last.current = told;
  const { region, points, settles } = last.current ?? { region: 0, points: 0, settles: false };
  const size = sizeOf(screen, board.size);
  const wide = (text: string) => (text.length * 0.5 * size + 8) * Math.min(1.15, screen.fontScale);

  useEffect(() => {
    if (!told) { cancelAnimation(time); time.value = -1; return; }
    let gone = false;
    // The clock starts with the tap, and what has to be measured is ready before the piece has come down.
    stage.value = NOWHERE;
    began.current = Date.now();
    time.value = 0;
    time.value = withTiming(over, { duration: over, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    void Promise.all([measured(here.current), places.find('board'), places.find(`mark-${told.region}`)]).then(([origin, whole, marker]) => {
      if (gone || !origin || !whole) return;
      const inside = { ...whole, x: whole.x - origin.x, y: whole.y - origin.y };
      const cell = whole.width / board.size;
      const middle = { x: inside.x + ((told.cell % board.size) + 0.5) * cell, y: inside.y + (Math.floor(told.cell / board.size) + 0.5) * cell };
      const room = { width: wide(`+${told.points}`), height: size * 1.16 * Math.min(1.15, screen.fontScale) };
      const { points, flight } = plan(told.cell, told.others, board.size, inside, marker && { ...marker, x: marker.x - origin.x, y: marker.y - origin.y }, screen, room);
      stage.value = { cell, middle, points, flight };
    });
    return () => { gone = true; };
  }, [told]);
  useEffect(() => {
    if (!early || Date.now() - began.current >= next) return;
    time.value = next;
    time.value = withTiming(over, { duration: over - next, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
  }, [early]);

  const play = { time, stage };
  return (
    // Kept, but out of the way of the phone's drawing while there is nothing to tell.
    <View style={{ position: 'absolute', inset: 0, display: told ? 'flex' : 'none' }}>
      {!still && Array.from({ length: SCRAPS }, (_, i) => <Bit key={`s${i}`} i={i} {...play}><Scrap region={region} i={i} size={16} /></Bit>)}
      {points > 0 && (
        <Points still={still} {...play}>
          <Lettering size={size} rounds={10} heavy fill={colours.key}>{`+${points}`}</Lettering>
        </Points>
      )}
      {settles && <Settled still={still} {...play}><View style={{ paddingHorizontal: 8, borderRadius: 11, borderWidth: 2, borderColor: colours.ink, backgroundColor: colours.key }}><Words kind="small" maxScale={1.15} oneLine style={{ fontWeight: '700', lineHeight: 19 }}>{words.snug}</Words></View></Settled>}
      {!still && Mark && Array.from({ length: SHARDS }, (_, i) => <Shard key={`b${i}`} i={i} {...play}><Mark region={region} i={i} size={SHARD} /></Shard>)}
      {!still && <Home {...play} colour={colours.key} />}
      {!still && Array.from({ length: TRAIL + 1 }, (_, i) => TRAIL - i).map((i) => <Ember key={`e${i}`} behind={i} {...play}>{i === 3 && Mark ? <View style={{ padding: (EMBER - 26) / 2 }}><Mark region={region} i={region} size={26} /></View> : <Star size={EMBER} fill={i % 2 ? colours.action : regions[region].fill} heart={i % 2 ? colours.key : colours.action} light={colours.key} ink={colours.ink} />}</Ember>)}
    </View>
  );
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

/** A piece of the marker that breaks off as it opens, up and out to both sides and then down. */
function Shard({ i, time, stage, children }: Play & { i: number; children: React.ReactNode }) {
  const aside = (i - (SHARDS - 1) / 2) / (SHARDS / 2);
  const style = useAnimatedStyle(() => {
    const part = (time.value - LEAVES) / (story.burst * (0.8 + spread(i) * 0.2));
    const { flight } = stage.value;
    if (part <= 0 || part >= 1 || !flight) return { opacity: 0 };
    return {
      opacity: Math.min(1, (1 - part) * 3),
      transform: [
        { translateX: flight.from.x - SHARD / 2 + aside * (8 + 34 * (1 - (1 - part) ** 2)) },
        { translateY: flight.from.y - SHARD / 2 - 6 - Math.sin(part * Math.PI) * (16 + 12 * spread(i, 0.43)) + part * part * 44 },
        { rotate: `${aside * 300 * part}deg` },
        { scale: 1 - part * 0.3 },
      ],
    };
  });
  return <Animated.View style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}

const STAR = 'M12 1.5L15.9 8.1L22.5 12L15.9 15.9L12 22.5L8.1 15.9L1.5 12L8.1 8.1Z';

/** What comes out of a marker: a star in its region's colour, pale round the outside, so that it shows on any land it passes, with a warm heart. Never a flame, or it would look like a life. */
const Star = ({ size = EMBER, fill, heart, light, ink }: { size?: number; fill: string; heart: string; light: string; ink: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d={STAR} fill={light} stroke={light} strokeWidth={7} strokeLinejoin="round" />
    <Path d={STAR} fill={fill} stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
    <Path d={STAR} fill={heart} transform="translate(12 12) scale(0.5) translate(-12 -12)" />
  </Svg>
);

/** What flies up out of the marker and to its piece. What follows it is smaller and goes out sooner. */
function Ember({ behind, time, stage, children }: Play & { behind: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const part = (time.value - LEAVES - behind * 24) / story.flight;
    const { flight } = stage.value;
    if (part <= 0 || part >= 1 || !flight) return { opacity: 0 };
    const eased = ease(part);
    const where = at(flight, eased);
    const sway = Math.sin(part * 10 + behind) * 5 * (1 - part);
    const large = (behind ? 0.86 - behind * 0.11 : 1) * Math.min(1, 0.2 + part * 2.8);
    return { opacity: behind ? (1 - behind / (TRAIL + 2)) * Math.min(1, (1 - part) * 4) : 1, transform: [{ translateX: where.x - EMBER / 2 + sway }, { translateY: where.y - EMBER / 2 - Math.sin(Math.PI * Math.min(1, part / 0.4)) * 26 }, { rotate: `${Math.sin(part * 8) * 14 * (1 - part)}deg` }, { scale: large }] };
  });
  return <Animated.View style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}

/** A ring of light where it comes home. */
function Home({ time, stage, colour }: Play & { colour: string }) {
  const style = useAnimatedStyle(() => {
    const part = (time.value - HOME) / story.glad;
    const { cell, middle } = stage.value;
    if (part <= 0 || part >= 1 || !cell) return { opacity: 0 };
    const out = 1 - (1 - part) ** 3;
    return { opacity: 1 - part, transform: [{ translateX: middle.x - RING / 2 }, { translateY: middle.y - RING / 2 }, { scale: (cell / RING) * (0.9 + out * 0.9) }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: RING, height: RING, borderRadius: RING / 2, borderWidth: 7, borderColor: colour, opacity: 0 }, style]} />;
}

/** What it was worth, at the square where it was earned. */
function Points({ still, time, stage, children }: Play & { still: boolean; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const [since, left] = [time.value - story.points, story.points + (still ? story.calm : story.read) - time.value];
    const { cell, points } = stage.value;
    if (since <= 0 || left <= 0 || !cell) return { opacity: 0 };
    const opacity = Math.min(1, since / 60, left / 170);
    if (still) return { opacity, transform: [{ translateX: points.x }, { translateY: points.y }, { scale: 1 }] };
    const pop = since < 110 ? 0.45 + (since / 110) * (POP - 0.45) : 1 + (POP - 1) * Math.max(0, 1 - (since - 110) / 130);
    return { opacity, transform: [{ translateX: points.x }, { translateY: points.y + 10 * (1 - Math.min(1, since / 110)) - Math.max(0, 1 - left / 170) * 12 }, { scale: pop }] };
  });
  return <Animated.View testID="points" style={[{ position: 'absolute', opacity: 0, flexDirection: 'row', alignItems: 'flex-end' }, style]}>{children}</Animated.View>;
}

/** A word under the piece that closed the last gap round it, or beside it where the points have that place. */
function Settled({ still, time, stage, children }: Play & { still: boolean; children: React.ReactNode }) {
  const [wide, setWide] = useState(0);
  const { width } = useWindowDimensions();
  const style = useAnimatedStyle(() => {
    const [since, left] = [time.value - story.points - story.snug, story.points + (still ? story.calm : story.read) - time.value];
    const { cell, middle, points } = stage.value;
    if (since <= 0 || left <= 0 || !cell || !wide) return { opacity: 0 };
    const beside = points.y > middle.y;
    const right = middle.x + cell * 0.5;
    const x = beside ? (right + wide < width - 6 ? right : middle.x - cell * 0.5 - wide) : Math.min(Math.max(middle.x - wide / 2, 6), width - wide - 6);
    const size = still ? 1 : since < 110 ? 0.5 + (since / 110) * 0.64 : 1 + 0.14 * Math.max(0, 1 - (since - 110) / 130);
    return { opacity: Math.min(1, since / 80, left / 180), transform: [{ translateX: x }, { translateY: beside ? middle.y - 11 : middle.y + cell * 0.46 }, { scale: size }, { rotate: '-3deg' }] };
  }, [wide, width, still]);
  return <Animated.View testID="snug" onLayout={({ nativeEvent }) => setWide(nativeEvent.layout.width)} style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}
