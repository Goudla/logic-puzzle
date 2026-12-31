import { type ComponentRef, type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { BONUS, LIVES } from '../../engine/session';
import { useTheme } from '../../theme';
import { Life } from '../../ui/Icon';
import { IconButton, Tag, Words, oneThing } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { WAY_HOME, keeps } from '../prizes/Slipping';
import { useProgress } from '../progress';
import { CORNER } from './Key';
import { Rolling } from './Rolling';
import { heights } from './fit';

/** Back, how far you are, the lives between the two numbers, and settings. */
export function Bar({ fact, score, paid = Infinity, together = false, hard, still, lives, worth, back, settings }: { fact: Fact; score: number; /** How many lives have paid their points at the end. */ paid?: number; /** The lives stay where they are, because the next screen counts them. */ together?: boolean; still: boolean; hard: boolean; lives: number; /** How many of them pay at the end. */ worth: number; back(): void; settings(): void }) {
  const { w } = useWords();
  const { colours } = useTheme();
  const goal = useRef<ComponentRef<typeof View>>(null);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: heights.bar }}>
      <View ref={keeps(WAY_HOME)} collapsable={false}><IconButton icon="back" label={w.home} own onPress={back} /></View>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
        <Number fact={fact} hard={hard} main />
        <Lives left={lives} paid={together ? Infinity : paid} goal={goal} />
        <Number fact={[w.playing.score, score]}><View ref={goal} collapsable={false}><Rolling value={score - (paid < worth ? (worth - paid) * BONUS : 0)} {...(paid < Infinity && paid ? { wait: motion.bonus.fly * 0.8, roll: motion.bonus.roll } : null)} still={still} colour={colours.onTable} hot={colours.action} /></View></Number>
      </View>
      <IconButton icon="settings" label={w.settings} own onPress={settings} />
    </View>
  );
}

type Fact = readonly [name: string, value: string | number];

function Number({ fact: [name, value], hard = false, main = false, children }: { /** Draws the value in its own way. */ children?: ReactNode; fact: Fact; hard?: boolean; main?: boolean }) {
  const { colours, shape } = useTheme();
  const { w } = useWords();
  const { width } = useWindowDimensions();
  return (
    <View accessible accessibilityRole={main ? 'header' : oneThing} accessibilityLabel={[`${name} ${value}`, hard && w.playing.aHardOne].filter(Boolean).join(', ')} style={{ alignItems: 'center', minWidth: 56 }}>
      {hard ? <Tag light={shape.edge > 0}>{width < 390 || w.playing.hardLevel.length > 13 ? w.hard : w.playing.hardLevel}</Tag> : <Words kind="small" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 20 }}>{name}</Words>}
      {children ?? <Words kind="heading" as="text" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 26 }}>{value}</Words>}
    </View>
  );
}

type Goal = RefObject<ComponentRef<typeof View> | null>;

function Lives({ left, paid, goal }: { left: number; paid: number; goal: Goal }) {
  const { colours, life, shape, words } = useTheme();
  const { w } = useWords();
  const last = left === 1;
  const lost = useLost(left);
  const here = (i: number) => i < left && !(paid < Infinity && paid > i);
  const one = (i: number) => <Life path={life} full={here(i)} colour={here(i) ? colours.life : colours.onTable} edge={shape.edge ? colours.onTable : undefined} size={!last || !i ? 30 : 22} />;
  return (
    <View accessible accessibilityRole={oneThing} accessibilityLabel={w.playing.livesOf(left, LIVES)} testID="lives" style={{ zIndex: 1, alignItems: 'center', paddingTop: last ? 3 : 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>{Array.from({ length: LIVES }, (_, i) => <Pays key={i} now={paid < Infinity && paid > i} goal={goal} flame={<Life path={life} full colour={colours.life} edge={shape.edge ? colours.onTable : undefined} size={30} />}>{last && !i ? <Beat>{one(i)}</Beat> : one(i)}{i === lost && <Smoke />}</Pays>)}</View>
      {last && <Words kind="small" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 19 }}>{words.lastLife.title}</Words>}
    </View>
  );
}

/** A life that was kept gives its points at the end: it leaves its place and drops into the score, and what it is worth shows where it was. */
function Pays({ now, goal, flame, children }: { now: boolean; goal: Goal; flame: ReactNode; children: ReactNode }) {
  const { colours } = useTheme();
  const part = useSharedValue(0);
  const [flown, way] = [useSharedValue(1), useSharedValue({ x: 0, y: 0 })];
  const from = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    part.value = now ? withTiming(1, { duration: motion.bonus.stay }) : 0;
    if (!now) return;
    from.current?.measureInWindow((x, y, width, height) => goal.current?.measureInWindow((gx, gy, gw, gh) => {
      way.value = { x: gx + gw / 2 - x - width / 2, y: gy + gh / 2 - y - height / 2 };
      flown.value = 0;
      flown.value = withTiming(1, { duration: motion.bonus.fly, easing: Easing.in(Easing.quad) });
    }));
  }, [now, part, flown, way, goal]);
  // Up a little and over, and small as it goes in.
  const flying = useAnimatedStyle(() => ({ opacity: flown.value < 1 ? 1 : 0, transform: [{ translateX: way.value.x * flown.value }, { translateY: way.value.y * flown.value - 13 * Math.sin(flown.value * Math.PI) }, { scale: 1.25 - 0.65 * flown.value }] }));
  const dropping = useAnimatedStyle(() => ({ opacity: Math.min(1, part.value * 6, (1 - part.value) * 5), transform: [{ translateY: part.value * 7 }] }));
  return (
    <View ref={from} collapsable={false}>
      {children}
      {now && <Animated.View testID="pays" aria-hidden pointerEvents="none" style={[{ position: 'absolute', left: 0, bottom: 0, zIndex: 1 }, flying]}>{flame}</Animated.View>}
      {now && <Animated.View aria-hidden pointerEvents="none" style={[{ position: 'absolute', top: 27, left: -12, right: -12 }, dropping]}><Words kind="heading" as="text" maxScale={1} colour={colours.onTable} style={{ fontSize: 18, lineHeight: 20, textAlign: 'center' }}>{`+${BONUS}`}</Words></Animated.View>}
    </View>
  );
}

/** The life that has just gone out, or null. */
function useLost(left: number): number | null {
  const less = useProgress((p) => p.settings.lessMovement);
  const still = useLessMotion() || less;
  const [had, setHad] = useState(left);
  const [lost, setLost] = useState<number | null>(null);
  if (left !== had) { setHad(left); setLost(left < had && !still ? left : null); }
  return lost;
}

/** A curl of smoke climbs from where a life was. */
function Smoke() {
  const { colours, smoke } = useTheme();
  const part = useSharedValue(0);
  useEffect(() => { part.value = withTiming(1, { duration: motion.goneOut, easing: Easing.out(Easing.quad) }); }, [part]);
  const climbing = useAnimatedStyle(() => ({ opacity: Math.min(1, part.value * 7) * (1 - part.value) * 1.2, transform: [{ translateY: 4 - 20 * part.value }, { translateX: 3 * Math.sin(part.value * 5) }, { scale: 0.7 + 0.5 * part.value }] }));
  return smoke ? <Animated.View testID="smoke" aria-hidden pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, bottom: 6, alignItems: 'center' }, climbing]}><Svg width={26} height={26} viewBox="0 0 24 24"><Path d={smoke} stroke={colours.onTable} strokeWidth={2.4} strokeLinecap="round" fill="none" /></Svg></Animated.View> : null;
}

/** Grows and shrinks a little, so the eye finds it. */
function Beat({ children }: { children: ReactNode }) {
  const less = useProgress((p) => p.settings.lessMovement);
  const still = useLessMotion() || less;
  const size = useSharedValue(1);
  useEffect(() => { size.value = still ? 1 : withRepeat(withTiming(1.12, { duration: motion.beat }), -1, true); }, [still, size]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  return <Animated.View style={[{ transformOrigin: '50% 90%' }, style]}>{children}</Animated.View>;
}

/** One thing to read, over the key. It grows upwards, so the board never moves, and scrolls when very large text needs more than there is. */
export function Says({ title, room, children, close }: { title?: string; /** Height it may take. */ room: number; children: string; close?(): void }) {
  const { colours, shape } = useTheme();
  const { w } = useWords();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  // Without room for a line of its own, a title is the first sentence.
  const apart = title && room > 110;
  const measured = (_: number, needs: number) => { if (needs > room) scroller.current?.flashScrollIndicators?.(); };
  return (
    <Animated.View entering={FadeIn.duration(motion.card)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: heights.key, maxHeight: room, borderRadius: CORNER, borderWidth: shape.edge, borderColor: colours.ink, backgroundColor: colours.card, paddingRight: close ? 4 : 0, flexDirection: 'row', alignItems: 'center' }}>
      <ScrollView ref={scroller} persistentScrollbar onContentSizeChange={measured} style={{ flexGrow: 0, flexShrink: 1, flexBasis: '100%', maxHeight: room - 2 * shape.edge }} contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 5 }} alwaysBounceVertical={false}>
        {apart && <Words kind="heading" live>{title}</Words>}
        <Words live style={{ lineHeight: 23 }}>{title && !apart ? `${title.replace(/[.!。！]$/, '')}${w.stop}${children}` : children}</Words>
      </ScrollView>
      {close && <IconButton icon="close" label={w.close} onPress={close} />}
    </Animated.View>
  );
}
