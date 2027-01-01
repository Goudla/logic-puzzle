import { type ComponentRef, memo, useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { Easing, ReduceMotion, type SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Board } from '../../engine/board';
import { useTheme } from '../../theme';
import { spread } from '../../ui/Embers';
import { Life } from '../../ui/Icon';
import { Lettering, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { type Flight, POP, type Point, type Story, at, ease, plan, sizeOf } from './story';
import { FREE, SWATCH } from './Key';
import { type Places, clockOf } from './use-stories';

const { story } = motion;
/** More than anyone can place while the first one is still being told. They are drawn once and used again. */
const TELLERS = 4;
const SCRAPS = 7;
const TRAIL = 5;
const EMBER = 40;
/** A shell is drawn this large and then sized, so that it stays sharp. */
const SHELL = 64;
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
const Teller = memo(function Teller({ story: told, board, places, here, still, early }: { story: Story | null; /** The next one has landed. The number makes room for its number, and the ember leaves. */ early: boolean; board: Board; places: Places; here: React.RefObject<ComponentRef<typeof View> | null>; still: boolean }) {
  const { colours, hatch, life, mark, words, Scrap } = useTheme();
  const screen = useWindowDimensions();
  const time = useSharedValue(-1);
  const stage = useSharedValue(NOWHERE);
  const { leaves, over } = clockOf(still);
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
      const { points, flight } = plan(told.cell, told.others, board.size, inside, marker && { ...marker, x: marker.x - origin.x, y: marker.y - origin.y }, screen, room, hatch ? -0.1 : 0.24);
      stage.value = { cell, middle, points, flight };
    });
    return () => { gone = true; };
  }, [told]);
  useEffect(() => {
    if (!early || Date.now() - began.current >= leaves) return;
    time.value = leaves;
    time.value = withTiming(over, { duration: over - leaves, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
  }, [early]);

  const play = { time, stage };
  return (
    // Kept, but out of the way of the phone's drawing while there is nothing to tell.
    <View style={{ position: 'absolute', inset: 0, display: told ? 'flex' : 'none' }}>
      {!still && Array.from({ length: SCRAPS }, (_, i) => <Bit key={`s${i}`} i={i} up={!!hatch} from={hatch ? hatch.at.at(-1)! - 20 : story.land} {...play}><Scrap region={region} i={i} size={BIT} /></Bit>)}
      {points > 0 && (
        <Points still={still} {...play}>
          <Lettering size={size} rounds={10} heavy fill={colours.key}>{`+${points}`}</Lettering>
        </Points>
      )}
      {settles && <Settled still={still} {...play}><View style={{ paddingHorizontal: 8, borderRadius: 11, borderWidth: 2, borderColor: colours.ink, backgroundColor: colours.key }}><Words kind="small" maxScale={1.15} oneLine style={{ fontWeight: '700', lineHeight: 19 }}>{words.snug}</Words></View></Settled>}
      {!still && Array.from({ length: TRAIL }, (_, i) => TRAIL - i).map((i) => <Ember key={`e${i}`} behind={i} {...play}><Life path={life} full size={EMBER} colour={i % 2 ? colours.action : colours.life} edge={colours.ink} /></Ember>)}
      {!still && (hatch ? <Left from={hatch.size} to={SWATCH * (mark.free?.size ?? 1)} {...play}><hatch.Left region={region} size={SHELL} /></Left> : <Ember behind={0} {...play}><Glowing path={life} hot={colours.life} heart={colours.action} light={colours.key} ink={colours.ink} /></Ember>)}
    </View>
  );
});

const BIT = 18;

/** A bit of what broke, thrown up where the piece came down or came out. */
function Bit({ i, up, from, time, stage, children }: Play & { i: number; /** Out of the top of something, and not from all round it, so that nothing falls across a face. */ up: boolean; /** When it flies. */ from: number; children: React.ReactNode }) {
  const way = up ? Math.PI * (0.94 + ((i + 0.5) / SCRAPS) * 1.12) : (i / SCRAPS) * Math.PI * 2 + spread(i) * 0.7;
  const far = (up ? 0.86 : 0.62) + spread(i, 0.43) * 0.42;
  const style = useAnimatedStyle(() => {
    const part = (time.value - from) / (story.burst * (0.75 + spread(i, 0.31) * 0.25));
    const { cell, middle } = stage.value;
    if (part <= 0 || part >= 1 || !cell) return { opacity: 0 };
    const out = 1 - (1 - part) ** 3;
    return {
      opacity: Math.min(1, (1 - part) * 3),
      transform: [
        { translateX: middle.x - BIT / 2 + Math.cos(way) * (0.55 + 0.6 * out) * cell * far },
        { translateY: middle.y - BIT / 2 + cell * 0.2 + Math.sin(way) * (0.55 + 0.6 * out) * cell * far * (up ? 1 : 0.6) - Math.sin(part * Math.PI) * cell * 0.5 + part * part * cell * 0.42 },
        { rotate: `${(spread(i, 0.61) - 0.5) * 420 * part}deg` },
        { scale: (cell / 48) * (1 - part * 0.35) },
      ],
    };
  }, [from, way, far, up]);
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
function Ember({ behind, time, stage, children }: Play & { behind: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const part = (time.value - story.ember - behind * 30) / story.flight;
    const { flight } = stage.value;
    if (part <= 0 || part >= 1 || !flight) return { opacity: 0 };
    const eased = ease(part);
    const where = at(flight, eased);
    const sway = Math.sin(part * 10 + behind) * 5 * (1 - part);
    const large = (behind ? 0.86 - behind * 0.11 : 1) * Math.min(1, 0.2 + part * 2.8) * (1 - 0.4 * Math.max(0, (part - 0.7) / 0.3));
    return { opacity: behind ? (1 - behind / (TRAIL + 2)) * Math.min(1, (1 - part) * 4) : 1, transform: [{ translateX: where.x - EMBER / 2 + sway }, { translateY: where.y - EMBER / 2 }, { rotate: `${Math.sin(part * 8) * 14 * (1 - part)}deg` }, { scale: large }] };
  });
  return <Animated.View style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
}

/** What a piece came out of, on its way back to the key. It begins as large as it stands in the square and ends as large as it stays. */
function Left({ from, to, time, stage, children }: Play & { /** How large it is for its square. */ from: number; /** How large it is in the key, in points. */ to: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const part = (time.value - story.ember) / story.flight;
    const { cell, flight } = stage.value;
    if (part <= 0 || part >= 1 || !flight) return { opacity: 0 };
    const eased = ease(part);
    const where = at(flight, eased);
    const size = cell * from + (to - cell * from) * eased;
    // Its picture stands on the lower edge of its square, and of its place in the key.
    const up = ((size - cell) * (1 - eased) + (size - FREE) * eased) / 2;
    return { opacity: 1, transform: [{ translateX: where.x - SHELL / 2 }, { translateY: where.y - up - SHELL / 2 }, { rotate: `${Math.sin(part * Math.PI * 2) * 16}deg` }, { scale: size / SHELL }] };
  }, [from, to]);
  return <Animated.View testID="left" style={[{ position: 'absolute', opacity: 0 }, style]}>{children}</Animated.View>;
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
    const [since, left] = [time.value - story.points - story.settles, story.points + (still ? story.calm : story.read) - time.value];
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
