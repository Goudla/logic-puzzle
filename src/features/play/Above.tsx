import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { LIVES, type Session, regionsLeft } from '../../engine/session';
import { useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { IconButton, Tag, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { RuleSigns } from './RuleSigns';
import { heights } from './fit';

/** Back, how far you are, and settings. */
export function Bar({ facts, hard, back, settings }: { facts: readonly (readonly [string, string | number])[]; hard: boolean; back(): void; settings(): void }) {
  const { colours, shape } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: heights.bar }}>
      <IconButton icon="back" label="Home" own onPress={back} />
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 34 }}>
        {facts.map(([name, value], i) => (
          <View key={name} accessible accessibilityRole={i ? undefined : 'header'} accessibilityLabel={`${name} ${value}${hard && !i ? ', a hard one' : ''}`} style={{ alignItems: 'center', minWidth: 64 }}>
            {hard && !i ? <Tag light={shape.edge > 0}>{`Hard ${name.toLowerCase()}`}</Tag> : <Words kind="small" colour={colours.onTable} style={{ lineHeight: 20 }}>{name}</Words>}
            <Words kind="heading" as="text" colour={colours.onTable} style={{ lineHeight: 26 }}>{value}</Words>
          </View>
        ))}
      </View>
      <IconButton icon="settings" label="Settings" own onPress={settings} />
    </View>
  );
}

export function Lives({ left }: { left: number }) {
  const { colours, life, shape } = useTheme();
  return (
    <View style={{ height: heights.lives, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
      <View accessible accessibilityLabel={`${left} of ${LIVES} lives left`} testID="lives" style={{ flexDirection: 'row', gap: 4 }}>
        {Array.from({ length: LIVES }, (_, i) => <Life key={i} path={life} full={i < left} colour={i < left ? colours.life : colours.onTable} edge={shape.edge ? colours.onTable : undefined} size={32} />)}
      </View>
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
        <View key={rule} style={{ flex: i ? 1 : 1.3, height: heights.rules - 8, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, borderRadius: 14, backgroundColor: colours.card }}>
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
  return (
    <View style={{ height: heights.marks, justifyContent: 'center', zIndex: 1, transform: [{ translateY: -lift }] }}>
      <View accessible accessibilityLabel={`Still to do: ${left.map((r) => regions[r].name).join(', ') || 'none'}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 5 }}>
        {Array.from({ length: session.board.size }, (_, r) => {
          const done = !left.includes(r);
          return (
            <View key={r} style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: colours.onTable, backgroundColor: regions[r].fill, alignItems: 'center', justifyContent: 'center' }}>
              {done && <Icon name="tick" size={16} colour={colours.tray} />}
            </View>
          );
        })}
      </View>
      {children}
    </View>
  );
}

/** A word by the board that goes away by itself. It lies over the markers, never over a square. */
export function Cheer({ children, sad = false }: { children: string; sad?: boolean }) {
  const { colours } = useTheme();
  return (
    <Animated.View key={children} entering={FadeIn.duration(motion.leave)} exiting={FadeOut.duration(motion.card)} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
      <View style={{ borderRadius: 18, paddingHorizontal: 14, paddingVertical: 3, backgroundColor: sad ? colours.wrong : colours.action }}><Words live kind="number" maxScale={1.1} oneLine colour={sad ? colours.key : colours.onAction} style={{ fontSize: sad ? 15 : 17, lineHeight: 24 }}>{children}</Words></View>
    </Animated.View>
  );
}

/** One thing to read, over the lives and the rules. It grows upwards, so the board never moves. */
export function Says({ title, children, close }: { title?: string; children: string; close?(): void }) {
  const { colours } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(motion.card)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: '100%', borderRadius: 22, backgroundColor: colours.card, paddingLeft: 18, paddingRight: close ? 4 : 18, paddingVertical: 10, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        {title && <Words kind="heading" live>{title}</Words>}
        <Words live>{children}</Words>
      </View>
      {close && <IconButton icon="close" label="Close" onPress={close} />}
    </Animated.View>
  );
}
