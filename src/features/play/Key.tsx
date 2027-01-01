import { type ReactNode, memo, useEffect, useRef } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { type Session, regionsLeft } from '../../engine/session';
import { useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { Words, oneThing } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { heights } from './fit';
import type { Places } from './use-stories';

export const CORNER = 16;
export const SWATCH = 23;
/** A marker that stands free is as wide and a little higher. */
export const FREE = 28;
/** Wide enough for five markers side by side. */
const BETWEEN = 3;
const SIDE = 5 * SWATCH + 4 * BETWEEN;

/** Something just happened, in a few words. */
export type News = { readonly title: string; readonly more?: string; readonly sad?: boolean; /** A run so long that the edge burns. It gets fire of its own. */ readonly hot?: boolean; /** Neither praise nor a mistake. */ readonly plain?: boolean; /** The big moment of a run. It keeps its place longer. */ readonly grand?: boolean };

/** What the map means, as on any paper map: what a piece needs at the left, and the regions, ticked off, at the right. */
export function Key({ session, waiting, flying, uncounted, places, still, news, lamps, broken = [], undo, open, run = 0, room = 0 }: { /** How many are right in a row, where nothing else says so. */ run?: number; /** Shows the rules as large as the player's own text. Only where they are smaller here. */ open?(): void; /** Regions that are found, but aren't ticked off yet. */ waiting: readonly number[]; /** Those whose ember is in the air. */ flying: readonly number[]; /** Found ones that the count doesn't have yet. */ uncounted: number; places: Places; still: boolean; session: Session; news: News | null; /** The board is done and every marker is found: they light up in turn. */ lamps: boolean; /** Rules a wrong try breaks, counted from nought. They stay lit until it is taken back. */ broken?: readonly number[]; /** Where a mistake can be taken back. */ undo?(): void; /** Height to spare for large text. */ room?: number }) {
  const { colours, life, shape, words } = useTheme();
  const { playing } = useWords().w;
  const { size } = session.board;
  const reading = useAway(!!news && !news.sad);
  // Every rule has to fit on its line on the narrowest phones too.
  const narrow = useWindowDimensions().width < 375;
  return (
    <View style={{ height: heights.key + room, flexDirection: 'row', alignItems: 'center', gap: narrow ? 3 : 6, paddingHorizontal: narrow ? 5 : 7, borderRadius: CORNER, borderWidth: shape.edge, borderColor: colours.ink, backgroundColor: colours.card }}>
      <View style={{ flex: 1, alignSelf: 'stretch', justifyContent: 'center' }}>
        <Animated.View style={reading}>
        <View accessible accessibilityRole={oneThing} accessibilityLabel={[playing.rules, `${words.needs.title} ${words.needs.rules.join(', ')}.`, broken.length && playing.broken(words.needs.rules.filter((_, i) => broken.includes(i)).join(', '))].filter(Boolean).join(' ')}>
        <Title>{words.needs.title}</Title>
        {words.needs.rules.map((rule, i) => {
          const lit = broken.includes(i);
          return (
            <View key={rule} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, marginLeft: -3, paddingHorizontal: 3, borderRadius: 7, backgroundColor: lit ? colours.wrong : undefined }}>
              <Sign rule={i} ink={lit ? colours.key : colours.ink} />
              <Words kind="small" maxScale={1.04} oneLine colour={lit ? colours.key : undefined} style={{ flex: 1, lineHeight: 18, marginVertical: -0.5, fontSize: narrow ? 14 : 15 }}>{rule}</Words>
            </View>
          );
        })}
        </View>
        </Animated.View>
        {open && <Pressable accessibilityRole="button" accessibilityLabel={playing.larger} hitSlop={10} onPress={open} style={{ position: 'absolute', right: 0, top: 4, width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 15, borderWidth: 2, borderColor: colours.ink, backgroundColor: colours.key }}><Icon name="larger" size={18} colour={colours.ink} /></Pressable>}
        {/* Praise covers what everybody knows by now, and never what was just found. */}
        {news && !news.sad && <Said news={news} still={still} undo={undo} />}
      </View>
      <View style={{ alignSelf: 'stretch', width: shape.edge ? 2 : 1, marginVertical: 7, borderRadius: 1, backgroundColor: colours.line }} />
      <View style={{ width: SIDE, alignSelf: 'stretch', justifyContent: 'center' }}>
        <Regions session={session} waiting={waiting} flying={flying} uncounted={uncounted} places={places} still={still} lamps={lamps} away={!!news?.sad} columns={Math.ceil(size / 2)} />
        {run > 1 && !news?.sad && <View testID="run" accessible accessibilityLabel={playing.runOf(run)} style={{ position: 'absolute', right: -14, top: -16, flexDirection: 'row', alignItems: 'center', paddingLeft: 3, paddingRight: 8, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colours.ink, backgroundColor: colours.key }}><Life path={life} full colour={colours.life} edge={colours.ink} size={18} /><Words kind="number" maxScale={1.15} style={{ fontSize: 15, lineHeight: 20 }}>{run}</Words></View>}
        {news?.sad && <Said key={news.title + news.more} news={news} still={still} undo={undo} />}
      </View>
    </View>
  );
}

const Title = ({ children, colour }: { children: ReactNode; colour?: string }) => <Words kind="heading" as="text" maxScale={1.15} oneLine colour={colour} style={{ fontSize: 18, lineHeight: 21, letterSpacing: 0.4 }}>{children}</Words>;

/** What a word covers goes out as the word comes in over it, and the other way round, so the place is never empty. */
const useAway = (away: boolean) => useAnimatedStyle(() => ({ opacity: withTiming(away ? 0 : 1, { duration: motion.leave }) }), [away]);

function Regions({ session, waiting, flying, uncounted, places, still, lamps, away, columns }: { lamps: boolean; session: Session; waiting: readonly number[]; flying: readonly number[]; uncounted: number; places: Places; still: boolean; away: boolean; columns: number }) {
  const { words, hatch, mark: { free } } = useTheme();
  const { playing } = useWords().w;
  const left = regionsLeft(session);
  const found = session.board.size - left.length - uncounted;
  const giving = useSwell(found, still, found === session.board.size ? 1.42 : 1.28);
  const fading = useAway(away);
  return (
    <Animated.View testID="marks" accessible accessibilityRole={oneThing} accessibilityLabel={`${words.regionsDone(session.board.size - left.length, session.board.size)}. ${playing.toDo(left.map((r) => words.regions[r]).join(', ') || playing.nothing)}`} style={[{ alignItems: 'center', gap: 6 }, fading]}>
      <Animated.View style={giving}><Title>{words.regionsDone(found, session.board.size)}</Title></Animated.View>
      <View style={{ width: columns * SWATCH + (columns - 1) * BETWEEN, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: BETWEEN, rowGap: free ? 2 : BETWEEN }}>
        {Array.from({ length: session.board.size }, (_, r) => (
          <Mark key={r} region={r} found={!left.includes(r) && !waiting.includes(r)} away={!!hatch && !still && waiting.includes(r)} coming={flying.includes(r)} still={still} lamp={lamps && !still ? r : -1} put={places.put(`mark-${r}`)} />
        ))}
      </View>
    </Animated.View>
  );
}

/** Grows for a moment each time a number goes up. */
function useSwell(number: number, still: boolean, much: number) {
  const size = useSharedValue(1);
  const before = useRef(number);
  useEffect(() => {
    if (number > before.current && !still) size.value = withSequence(withTiming(much, { duration: 110, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 260, easing: Easing.out(Easing.back(2.2)) }));
    before.current = number;
  }, [number, still, much, size]);
  return useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
}

const { story } = motion;
/** An ember in the air is so near its marker by then that nobody can take it for another's. */
const NEAR = story.flight * 0.5;

/** One region's place in the key. While its ember comes near it leans in with a bright edge, so the eye knows where to look. When the ember is home it lights up, swells, and shows what was found. Where a piece comes out of its marker, the place is hollow till what is left of it comes back. */
const Mark = memo(function Mark({ region, found, away, coming, still, lamp, put }: { /** What stood here is on the board now. */ away: boolean; /** Its turn to light up at the end, counted from nought. -1 while there is none. */ lamp: number; region: number; found: boolean; /** Its ember is on the way. */ coming: boolean; still: boolean; put: ReturnType<Places['put']> }) {
  const { regions, colours, mark: { Draw, free } } = useTheme();
  const [size, bright, light, was] = [useSharedValue(1), useSharedValue(0), useSharedValue(0), useRef(found)];
  useEffect(() => {
    if (still || found === was.current) {
      size.value = coming && !still ? withDelay(NEAR, withTiming(1.15, { duration: story.flight * 0.3 })) : 1;
      bright.value = coming && !still ? withDelay(NEAR, withTiming(1, { duration: 120 })) : 0;
      was.current = found;
      return;
    }
    was.current = found;
    if (!found) { size.value = 1; bright.value = 0; return; }
    size.value = withSequence(withTiming(1.42, { duration: 110, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 260, easing: Easing.out(Easing.back(2.2)) }));
    bright.value = withDelay(260, withTiming(0, { duration: 220 }));
    light.value = withSequence(withTiming(0.9, { duration: 0 }), withTiming(0, { duration: 140 }));
  }, [found, coming, still, light, was, size, bright]);
  useEffect(() => {
    if (lamp < 0) return;
    const { wait, step, up, down } = motion.lamps;
    const turn = wait + lamp * step;
    size.value = withDelay(turn, withSequence(withTiming(1.3, { duration: up, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: down, easing: Easing.out(Easing.back(1.6)) })));
    bright.value = withDelay(turn, withSequence(withTiming(1, { duration: up }), withTiming(0.0, { duration: down })));
  }, [lamp, size, bright]);
  const swelling = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  // While it is large it lies over its neighbours.
  const lifting = useAnimatedStyle(() => ({ zIndex: size.value > 1.01 ? 1 : 0 }));
  const edging = useAnimatedStyle(() => ({ opacity: bright.value }));
  const shining = useAnimatedStyle(() => ({ opacity: light.value }));
  const glow = lamp < 0 ? colours.life : colours.action;
  const high = free ? FREE : SWATCH;
  const art = SWATCH * (free?.size ?? 1);
  return (
    <Animated.View style={lifting}>
      <View ref={put} collapsable={false} style={{ width: SWATCH, height: high }}>
        <Animated.View testID={found ? `found-${region}` : undefined} style={[{ width: SWATCH, height: high }, free && { transformOrigin: '50% 100%' }, swelling]}>
          {free ? <>
            <Animated.View style={[{ position: 'absolute', left: -3, right: -3, top: -2, bottom: -3, borderTopLeftRadius: '50%', borderTopRightRadius: '50%', borderBottomLeftRadius: '46%', borderBottomRightRadius: '46%', borderWidth: 3.5, borderColor: glow }, edging]} />
            <View style={{ position: 'absolute', left: (SWATCH - art) / 2, bottom: 0, opacity: away ? 0.2 : 1 }}><Draw region={region} size={art} found={found} /></View>
            <Animated.View style={[{ position: 'absolute', inset: 1, borderTopLeftRadius: '50%', borderTopRightRadius: '50%', borderBottomLeftRadius: '46%', borderBottomRightRadius: '46%', backgroundColor: colours.key }, shining]} />
          </> : <>
            <Animated.View style={[{ position: 'absolute', inset: -3.5, borderRadius: 10, backgroundColor: glow }, edging]} />
            <View style={{ width: SWATCH, height: SWATCH, borderRadius: 7, borderWidth: 1.5, borderColor: colours.ink, backgroundColor: regions[region].fill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {/* Until it is found it shows its drawing, so nobody has to go by the colour alone. */}
              <Draw region={region} size={SWATCH - 3} found={found} />
              <Animated.View style={[{ position: 'absolute', inset: 0, backgroundColor: colours.key }, shining]} />
            </View>
          </>}
        </Animated.View>
      </View>
    </Animated.View>
  );
});

/** A word on what just happened. Praise takes the place of the rules, and a mistake that of the markers, because the rule it broke has to be seen. Never on a square, and it goes away by itself. Where Undo is there, a sad one can be pressed to take the try back. */
function Said({ news: { title, more, sad, hot, grand, plain }, still, undo }: { news: News; still: boolean; undo?(): void }) {
  const { colours, life } = useTheme();
  const fiery = hot || grand;
  // Praise pops in. A mistake comes quietly.
  const size = useSharedValue(sad || still ? 1 : 0.88);
  useEffect(() => { size.value = withDelay(sad ? motion.leave : 0, withSequence(withTiming(sad || still ? 1 : 1.07, { duration: 110, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 140 }))); }, [size, sad, still]);
  // The next word comes in the same place, with a jump of its own.
  const before = useRef(title);
  useEffect(() => {
    if (title !== before.current && !still) size.value = withSequence(withTiming(1.09, { duration: 90, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 200, easing: Easing.out(Easing.back(2)) }));
    before.current = title;
  }, [title, still, size]);
  const popping = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  const ink = plain ? colours.ink : sad || fiery ? colours.key : colours.onAction;
  return (
    <Animated.View testID="said" aria-hidden entering={FadeIn.delay(sad ? motion.leave / 3 : 0).duration(sad ? motion.leave : 60)} exiting={FadeOut.duration(motion.leave)} pointerEvents={sad && undo ? 'auto' : 'none'} style={{ position: 'absolute', inset: 0, left: sad ? 0 : -4, marginVertical: 5 }}>
      <Animated.View style={[{ flex: 1, borderRadius: 10, borderWidth: plain ? 2 : 0, borderColor: colours.ink, backgroundColor: plain ? colours.key : sad ? colours.wrong : fiery ? colours.ink : colours.action }, popping]}>
        <Pressable accessible={false} focusable={false} onPress={undo} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
          {fiery && <View style={{ flexDirection: 'row', marginBottom: -3 }}>{[16, 21, 16].map((size, i) => <View key={i} style={{ justifyContent: 'flex-end' }}><Life path={life} full size={size} colour={colours.life} edge={colours.key} /></View>)}</View>}
          <Words kind="heading" as="text" maxScale={1.15} oneLine colour={ink} style={{ textAlign: 'center' }}>{title}</Words>
          {more && <Words kind="small" maxScale={1.15} colour={ink} style={{ textAlign: 'center', lineHeight: 18 }}>{more}</Words>}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

/** Three signs, drawn as a map would: a line each way, one piece of land, and the eight squares all round. */
export function Sign({ rule, ink, size = 15 }: { rule: number; ink: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" aria-hidden>
      {rule === 0 ? <Path d="M9 1.5V5M9 13V16.5M1.5 9H5M13 9H16.5" stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
        : rule === 1 ? <Path d="M4 3.2C6.5 1.4 10 2.8 12.6 2.4S17 5.4 16 8.6S16.4 14.6 13 15.6S7.4 15 4.8 15.8S1.4 12.4 2.2 9.4S1.8 5 4 3.2Z" stroke={ink} strokeWidth={1.9} fill="none" />
        : [2.2, 9, 15.8].flatMap((x) => [2.2, 9, 15.8].map((y) => (x === 9 && y === 9 ? null : <Circle key={`${x} ${y}`} cx={x} cy={y} r={1.5} fill={ink} />)))}
      <Circle cx={9} cy={9} r={3} fill={ink} />
    </Svg>
  );
}
