import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';
import { LIVES, type Session, regionsLeft } from '../../engine/session';
import { useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { IconButton, Tag, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { RuleSigns } from './RuleSigns';
import { heights } from './fit';

/** Back, how far you are, the lives between the two numbers, and settings. */
export function Bar({ facts: [first, second], hard, lives, back, settings }: { facts: readonly [Fact, Fact]; hard: boolean; lives: number; back(): void; settings(): void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: heights.bar }}>
      <IconButton icon="back" label="Home" own onPress={back} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
        <Number fact={first} hard={hard} main />
        <Lives left={lives} />
        <Number fact={second} />
      </View>
      <IconButton icon="settings" label="Settings" own onPress={settings} />
    </View>
  );
}

type Fact = readonly [name: string, value: string | number];

function Number({ fact: [name, value], hard = false, main = false }: { fact: Fact; hard?: boolean; main?: boolean }) {
  const { colours, shape } = useTheme();
  return (
    <View accessible accessibilityRole={main ? 'header' : undefined} accessibilityLabel={`${name} ${value}${hard ? ', a hard one' : ''}`} style={{ alignItems: 'center', minWidth: 56 }}>
      {hard ? <Tag light={shape.edge > 0}>{`Hard ${name.toLowerCase()}`}</Tag> : <Words kind="small" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 20 }}>{name}</Words>}
      <Words kind="heading" as="text" maxScale={1.15} colour={colours.onTable} style={{ lineHeight: 26 }}>{value}</Words>
    </View>
  );
}

function Lives({ left }: { left: number }) {
  const { colours, life, shape } = useTheme();
  return (
    <View accessible accessibilityLabel={`${left} of ${LIVES} lives left`} testID="lives" style={{ flexDirection: 'row' }}>
      {Array.from({ length: LIVES }, (_, i) => <Life key={i} path={life} full={i < left} colour={i < left ? colours.life : colours.onTable} edge={shape.edge ? colours.onTable : undefined} size={30} />)}
    </View>
  );
}

/** The three rules, always in sight: a picture and a few words each. */
export function Rules() {
  const { colours, words } = useTheme();
  const said = ['One per row and column', `One per ${words.region.one}`, 'No two touching'];
  return (
    <View accessible accessibilityLabel={`The rules. ${said.join('. ')}.`} style={{ height: heights.rules, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {said.map((rule, i) => (
        <View key={rule} style={{ flex: i ? 1 : 1.3, height: heights.rules - 12, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, borderRadius: 14, backgroundColor: colours.card }}>
          <RuleSigns size={25} only={i} />
          <Words kind="small" maxScale={1.15} style={{ flex: 1, fontSize: 15, lineHeight: 18 }}>{rule}</Words>
        </View>
      ))}
    </View>
  );
}

/** One marker for each region, on the board's top edge. It is ticked off once the region has its piece. */
export function Marks({ session, lift, children }: { session: Session; /** Room for a border that runs outside the board. */ lift: number; children?: ReactNode }) {
  const { regions, colours } = useTheme();
  const left = regionsLeft(session);
  // The markers go out before a word comes in, and come back after it has gone, so the two never mix.
  const away = !!children;
  const fading = useAnimatedStyle(() => ({ opacity: withDelay(away ? 0 : motion.leave, withTiming(away ? 0 : 1, { duration: motion.leave })) }), [away]);
  return (
    <View style={{ height: heights.marks, justifyContent: 'center', transform: [{ translateY: -lift }] }}>
      <Animated.View testID="marks" accessible accessibilityLabel={`Still to do: ${left.map((r) => regions[r].name).join(', ') || 'none'}`} style={[{ flexDirection: 'row', justifyContent: 'center', gap: 5 }, fading]}>
        {Array.from({ length: session.board.size }, (_, r) => {
          const done = !left.includes(r);
          return (
            <View key={r} style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colours.onTable, backgroundColor: regions[r].fill, alignItems: 'center', justifyContent: 'center' }}>
              {done && <Icon name="tick" size={16} colour={colours.tray} />}
            </View>
          );
        })}
      </Animated.View>
      {children}
    </View>
  );
}

/** A word by the board that goes away by itself. It takes the place of the markers, never of a square. */
export function Cheer({ children, sad = false }: { children: string; sad?: boolean }) {
  const { colours } = useTheme();
  return (
    <Animated.View key={children} entering={FadeIn.delay(motion.leave).duration(motion.leave)} exiting={FadeOut.duration(motion.leave)} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
      <View style={{ borderRadius: 18, paddingHorizontal: 14, paddingVertical: 3, backgroundColor: sad ? colours.wrong : colours.action }}><Words live kind="number" maxScale={1.1} oneLine colour={sad ? colours.key : colours.onAction} style={{ fontSize: sad ? 15 : 17, lineHeight: 24 }}>{children}</Words></View>
    </Animated.View>
  );
}

/** How far a long text may come down over the markers. The border of the board starts below that. */
const OVER_MARKS = 14;
/** The gap when it stays above them. */
const ABOVE_MARKS = 6;

/** One thing to read, over the rules. It grows upwards, so the board never moves, then down over the markers, and scrolls when very large text needs more than there is. */
export function Says({ title, room, children, close }: { title?: string; /** Height it may take. */ room: number; children: string; close?(): void }) {
  const { colours } = useTheme();
  const [long, setLong] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  // Without room for a line of its own, a title is the first sentence.
  const apart = title && room > 84;
  const measured = (_: number, needs: number) => {
    setLong(needs > room - ABOVE_MARKS);
    if (needs > room + OVER_MARKS) scroller.current?.flashScrollIndicators?.();
  };
  return (
    <Animated.View entering={FadeIn.duration(motion.card)} style={{ position: 'absolute', left: 0, right: 0, bottom: long ? -OVER_MARKS : ABOVE_MARKS, minHeight: heights.rules - ABOVE_MARKS * 2, maxHeight: room + (long ? OVER_MARKS : -ABOVE_MARKS), borderRadius: 22, backgroundColor: colours.card, paddingRight: close ? 4 : 0, flexDirection: 'row', alignItems: 'center' }}>
      <ScrollView ref={scroller} persistentScrollbar onContentSizeChange={measured} style={{ flexGrow: 0, flexShrink: 1, flexBasis: '100%', maxHeight: '100%' }} contentContainerStyle={{ paddingLeft: 18, paddingRight: 18, paddingVertical: 5 }} alwaysBounceVertical={false}>
        {apart && <Words kind="heading" live>{title}</Words>}
        <Words live style={{ lineHeight: 23 }}>{title && !apart ? `${title}. ${children}` : children}</Words>
      </ScrollView>
      {close && <IconButton icon="close" label="Close" onPress={close} />}
    </Animated.View>
  );
}
