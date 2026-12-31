import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { type Session, regionsLeft } from '../../engine/session';
import { useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { heights } from './fit';

export const CORNER = 16;
const SWATCH = 23;
/** Wide enough for five markers side by side. */
const BETWEEN = 3;
const SIDE = 5 * SWATCH + 4 * BETWEEN;

/** Something just happened, in a few words. */
export type News = { readonly title: string; readonly more?: string; readonly sad?: boolean; /** A long run, which gets its own look. */ readonly grand?: boolean };

/** What the map means, as on any paper map: what a piece needs at the left, and the regions, ticked off, at the right. */
export function Key({ session, news, broken = [], undo, room = 0 }: { session: Session; news: News | null; /** Rules a wrong try breaks, counted from nought. They stay lit until it is taken back. */ broken?: readonly number[]; undo(): void; /** Height to spare for large text. */ room?: number }) {
  const { colours, shape, words } = useTheme();
  const { playing } = useWords().w;
  const { size } = session.board;
  return (
    <View style={{ height: heights.key + room, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 7, borderRadius: CORNER, borderWidth: shape.edge, borderColor: colours.ink, backgroundColor: colours.card }}>
      <View accessible accessibilityLabel={[playing.rules, `${words.needs.title} ${words.needs.rules.join(', ')}.`, broken.length && playing.broken(words.needs.rules.filter((_, i) => broken.includes(i)).join(', '))].filter(Boolean).join(' ')} style={{ flex: 1 }}>
        <Title>{words.needs.title}</Title>
        {words.needs.rules.map((rule, i) => {
          const lit = broken.includes(i);
          return (
            <View key={rule} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, marginLeft: -3, paddingHorizontal: 3, borderRadius: 7, backgroundColor: lit ? colours.wrong : undefined }}>
              <Sign rule={i} ink={lit ? colours.key : colours.ink} />
              <Words kind="small" maxScale={1.15} oneLine colour={lit ? colours.key : undefined} style={{ flex: 1, lineHeight: 18, marginVertical: -0.5 }}>{rule}</Words>
            </View>
          );
        })}
      </View>
      <View style={{ alignSelf: 'stretch', width: shape.edge ? 2 : 1, marginVertical: 7, borderRadius: 1, backgroundColor: colours.line }} />
      <View style={{ width: SIDE, alignSelf: 'stretch', justifyContent: 'center' }}>
        <Regions session={session} away={!!news} columns={Math.ceil(size / 2)} />
        {news && <Said key={news.title + news.more} news={news} undo={undo} />}
      </View>
    </View>
  );
}

const Title = ({ children, colour }: { children: ReactNode; colour?: string }) => <Words kind="heading" as="text" maxScale={1.15} oneLine colour={colour} style={{ fontSize: 18, lineHeight: 21, letterSpacing: 0.4 }}>{children}</Words>;

/** They go out before a word comes in, and come back after it has gone, so the two never mix. */
function Regions({ session, away, columns }: { session: Session; away: boolean; columns: number }) {
  const { regions, colours, words, Marker } = useTheme();
  const { playing } = useWords().w;
  const left = regionsLeft(session);
  const fading = useAnimatedStyle(() => ({ opacity: withDelay(away ? 0 : motion.leave, withTiming(away ? 0 : 1, { duration: motion.leave })) }), [away]);
  return (
    <Animated.View testID="marks" accessible accessibilityLabel={playing.toDo(left.map((r) => words.regions[r]).join(', ') || playing.nothing)} style={[{ alignItems: 'center', gap: 6 }, fading]}>
      <Title>{words.regionsDone(session.board.size - left.length, session.board.size)}</Title>
      <View style={{ width: columns * SWATCH + (columns - 1) * BETWEEN, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: BETWEEN }}>
        {Array.from({ length: session.board.size }, (_, r) => (
          <View key={r} style={{ width: SWATCH, height: SWATCH, borderRadius: 7, borderWidth: 1.5, borderColor: colours.ink, backgroundColor: regions[r].fill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {/* Until it is ticked off it shows its drawing, so nobody has to go by the colour alone. */}
            {left.includes(r) ? <Marker region={r} size={SWATCH - 3} /> : <Icon name="tick" size={18} colour={colours.ink} />}
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

/** A word on what just happened. It takes the place of the markers, never of a square, and goes away by itself. A sad one can be pressed to take the try back, as the Undo button does. */
function Said({ news: { title, more, sad, grand }, undo }: { news: News; undo(): void }) {
  const { colours, life } = useTheme();
  const ink = sad || grand ? colours.key : colours.onAction;
  return (
    <Animated.View testID="said" aria-hidden entering={FadeIn.delay(motion.leave).duration(motion.leave)} exiting={FadeOut.duration(motion.leave)} pointerEvents={sad ? 'auto' : 'none'} style={{ position: 'absolute', inset: 0, marginVertical: 5, borderRadius: 10, backgroundColor: sad ? colours.wrong : grand ? colours.ink : colours.action }}>
      <Pressable accessible={false} focusable={false} onPress={undo} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
        {grand && <View style={{ flexDirection: 'row', marginBottom: -3 }}>{[16, 21, 16].map((size, i) => <View key={i} style={{ justifyContent: 'flex-end' }}><Life path={life} full size={size} colour={colours.life} edge={colours.key} /></View>)}</View>}
        <Words kind="heading" as="text" maxScale={1.15} oneLine colour={ink} style={{ textAlign: 'center' }}>{title}</Words>
        {more && <Words kind="small" maxScale={1.15} colour={ink} style={{ textAlign: 'center', lineHeight: 18 }}>{more}</Words>}
      </Pressable>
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
