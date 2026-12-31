import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { levelIsHard, today } from '../../content/boards';
import { type Session } from '../../engine/session';
import { type Theme, useTheme } from '../../theme';
import { Button, IconButton, Panel, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useProgress } from '../progress';
import { Confetti } from './Confetti';
import { clock, dateOf } from './clock';
import type { Slot } from './store';

/** The whole screen, for a moment: the character dances, one true thing is said, and one button leads on. */
export function Finish({ session, seconds, slot, still, next, home }: { session: Session; seconds: number; slot: Slot; still: boolean; next(): void; home(): void }) {
  const { words, colours, shape, Scene } = useTheme();
  const { top } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { width, height, fontScale } = useWindowDimensions();
  const { streak, days } = useProgress();
  const day = slot.kind === 'day';
  const best = Math.min(...Object.values(days).map((d) => d.seconds));
  // Only where it might not fit: a list that scrolls is cut off at its own edge, short of the home bar.
  const tight = height < 620 || fontScale > 1.2;
  const facts: [string | number, string][] = day
    ? [[clock(seconds), 'your time'], [clock(best), 'your best']]
    : [[session.score, 'points'], [session.bestRun, 'right in a row'], ...(streak > 1 ? [[streak, 'wins in a row'] as [number, string]] : [])];
  // On a panel the words are dark on light. Without one they stand on the stage itself.
  const ink = shape.panel ? colours.ink : colours.onStage;
  const onward = <Button big label={day ? 'Done' : 'Next level'} tag={!day && levelIsHard(slot.n + 1) ? 'Hard' : undefined} onPress={next} />;
  const page = (
    <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14 }}>
      {!day && <View style={{ alignSelf: 'flex-start', marginLeft: -8 }}><IconButton own icon="back" label="Home" onPress={home} /></View>}
      <View onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1, minHeight: 130 }} />
      <Panel style={{ gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Words kind="number" colour={ink}>{day ? 'Daily done!' : `Level ${slot.n} done!`}</Words>
          <Words kind="title" live colour={ink} style={{ textAlign: 'center', fontSize: 40, lineHeight: 46 }}>{words.won[session.board.seed % words.won.length]}</Words>
          <Words colour={ink} style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, rowGap: 6, marginTop: 8 }}>
            {facts.map(([value, name]) => <View key={name} style={{ alignItems: 'center' }}><Words kind="title" as="text" colour={ink}>{value}</Words><Words kind="small" colour={ink}>{name}</Words></View>)}
          </View>
          {day && <Days date={slot.date} seconds={seconds} ink={ink} />}
        </View>
        {!tight && onward}
      </Panel>
    </View>
  );
  return (
    <Animated.View entering={still ? undefined : FadeIn.duration(motion.finish)} testID="finish" style={{ position: 'absolute', inset: 0, backgroundColor: colours.stage }}>
      {/* As wide as the screen and up behind the clock, whatever this stands in. */}
      {free.height > 0 && <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -width / 2, width, top: -top }}><Scene near mood="happy" width={width} top={top + free.top} height={free.height - (shape.panel ? 20 : 0)} still={still} /></View>}
      {!still && <Confetti />}
      {tight ? (
        <>
          <ScrollView contentContainerStyle={{ flexGrow: 1, overflow: 'hidden' }}>{page}</ScrollView>
          <View style={{ padding: 16, paddingTop: 8, backgroundColor: shape.panel }}>{onward}</View>
        </>
      ) : page}
    </Animated.View>
  );
}

/** How many earlier days stand beside this one. */
const EARLIER = 5;
const TALLEST = 46;

/** This day's time beside the player's own earlier ones. Shorter is faster. */
function Days({ date, seconds, ink }: { date: string; seconds: number; ink: string }) {
  const { colours, shape, type: { number: strong } } = useTheme();
  const { days } = useProgress();
  const earlier = Object.keys(days).filter((d) => d < date).sort().slice(-EARLIER);
  if (!earlier.length) return <Words kind="small" colour={ink} style={{ textAlign: 'center', marginTop: 8 }}>Your first one. The next will have a time to beat.</Words>;
  const bars = [...earlier.map((d) => ({ name: dateOf(d, { day: 'numeric', month: 'short' }), took: days[d].seconds, now: false })), { name: date === today() ? 'Today' : dateOf(date, { day: 'numeric', month: 'short' }), took: seconds, now: true }];
  const longest = Math.max(1, ...bars.map((b) => b.took));
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 10, gap: 2 }}>
      <Words kind="small" as="text" maxScale={1.15} colour={ink} style={{ textAlign: 'center' }}>Your days. Shorter is faster.</Words>
      <View testID="days" accessible accessibilityLabel={`Your times. ${bars.map((b) => `${b.name} ${clock(b.took)}`).join(', ')}`} style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
        {bars.map(({ name, took, now }) => (
          <View key={name} style={{ flex: 1, maxWidth: 64, alignItems: 'center' }}>
            <Words kind="small" as="text" maxScale={1.15} oneLine colour={ink} style={now ? strong : undefined}>{clock(took)}</Words>
            <View style={{ alignSelf: 'stretch', height: Math.max(8, (TALLEST * took) / longest), borderRadius: 7, borderWidth: shape.edge ? 2.5 : 0, borderColor: ink, backgroundColor: now ? colours.action : colours.line }} />
            <Words kind="small" as="text" maxScale={1.15} oneLine colour={ink} style={now ? strong : undefined}>{name}</Words>
          </View>
        ))}
      </View>
    </View>
  );
}

/** One true thing about how it went. */
function trueThing({ helps, slips, board }: Session, { piece }: Theme['words']): string {
  const clean = !slips;
  const helped = helps.hint + helps.ruleOut + helps.placeOne;
  if (!helped && clean) return 'No help and no mistakes.';
  if (!helped) return 'You did it all without help.';
  if (clean) return `Every ${piece.one} right the first time.`;
  return `All ${board.size} ${piece.many} have their own space.`;
}
