import { type ComponentRef, type ReactNode, useEffect, useRef } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LIVES } from '../../engine/session';
import { useTheme } from '../../theme';
import { Life } from '../../ui/Icon';
import { IconButton, Tag, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { useProgress } from '../progress';
import { CORNER } from './Key';
import { heights } from './fit';

/** Back, how far you are, the lives between the two numbers, and settings. */
export function Bar({ facts: [first, second], hard, lives, back, settings }: { facts: readonly [Fact, Fact]; hard: boolean; lives: number; back(): void; settings(): void }) {
  const { w } = useWords();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: heights.bar }}>
      <IconButton icon="back" label={w.home} own onPress={back} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
        <Number fact={first} hard={hard} main />
        <Lives left={lives} />
        <Number fact={second} />
      </View>
      <IconButton icon="settings" label={w.settings} own onPress={settings} />
    </View>
  );
}

type Fact = readonly [name: string, value: string | number];

function Number({ fact: [name, value], hard = false, main = false }: { fact: Fact; hard?: boolean; main?: boolean }) {
  const { colours, shape } = useTheme();
  const { w } = useWords();
  const { width } = useWindowDimensions();
  return (
    <View accessible accessibilityRole={main ? 'header' : undefined} accessibilityLabel={[`${name} ${value}`, hard && w.playing.aHardOne].filter(Boolean).join(', ')} style={{ alignItems: 'center', minWidth: 56 }}>
      {hard ? <Tag light={shape.edge > 0}>{width < 390 || w.playing.hardLevel.length > 13 ? w.hard : w.playing.hardLevel}</Tag> : <Words kind="small" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 20 }}>{name}</Words>}
      <Words kind="heading" as="text" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 26 }}>{value}</Words>
    </View>
  );
}

function Lives({ left }: { left: number }) {
  const { colours, life, shape, words } = useTheme();
  const { w } = useWords();
  const last = left === 1;
  const one = (i: number) => <Life path={life} full={i < left} colour={i < left ? colours.life : colours.onTable} edge={shape.edge ? colours.onTable : undefined} size={!last || !i ? 30 : 22} />;
  return (
    <View accessible accessibilityLabel={w.playing.livesOf(left, LIVES)} testID="lives" style={{ alignItems: 'center', paddingTop: last ? 3 : 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>{Array.from({ length: LIVES }, (_, i) => (last && !i ? <Beat key={i}>{one(i)}</Beat> : <View key={i}>{one(i)}</View>))}</View>
      {last && <Words kind="small" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 19 }}>{words.lastLife.title}</Words>}
    </View>
  );
}

/** Grows and shrinks a little, so the eye finds it. */
function Beat({ children }: { children: ReactNode }) {
  const less = useProgress((p) => p.settings.lessMovement);
  const still = useReducedMotion() || less;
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
