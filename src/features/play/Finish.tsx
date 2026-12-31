import { View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { levelIsHard } from '../../content/boards';
import { type Session } from '../../engine/session';
import { type Theme, useTheme } from '../../theme';
import { Button, IconButton, Panel, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useProgress } from '../progress';
import { Confetti } from './Confetti';
import { clock } from './clock';
import type { Slot } from './store';

/** The whole screen, for a moment: the character dances, one true thing is said, and one button leads on. */
export function Finish({ session, seconds, slot, placed, still, next, home }: { session: Session; seconds: number; slot: Slot; placed: readonly number[]; still: boolean; next(): void; home(): void }) {
  const { words, colours, shape, Hero } = useTheme();
  const { width, height } = useWindowDimensions();
  const { streak, days } = useProgress();
  const day = slot.kind === 'day';
  const best = Math.min(...Object.values(days).map((d) => d.seconds));
  const hero = Math.min(320, width * 0.72, height * 0.36, Math.max(120, height - 430));
  const facts: [string | number, string][] = day
    ? [[clock(seconds), 'your time'], [clock(best), 'your best']]
    : [[session.score, 'points'], [session.bestRun, 'right in a row'], ...(streak > 1 ? [[streak, 'wins in a row'] as [number, string]] : [])];
  // On a panel the words are dark on light. Without one they stand on the stage itself.
  const ink = shape.panel ? colours.ink : colours.onStage;
  return (
    <Animated.View entering={still ? undefined : FadeIn.duration(motion.finish)} testID="finish" style={{ position: 'absolute', inset: 0, backgroundColor: colours.stage }}>
      {!still && <Confetti />}
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14 }}>
        {!day && <View style={{ alignSelf: 'flex-start', marginLeft: -8 }}><IconButton own icon="back" label="Home" onPress={home} /></View>}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: shape.panel ? 24 : 0 }}><Hero mood="happy" size={hero} still={still} /></View>
        <Panel style={{ gap: 18 }}>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Words kind="number" colour={ink}>{day ? 'Daily done!' : `Level ${slot.n} done!`}</Words>
            <Words kind="title" live colour={ink} style={{ textAlign: 'center', fontSize: 40, lineHeight: 46 }}>{words.won[session.board.seed % words.won.length]}</Words>
            <Words colour={ink} style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, rowGap: 6, marginTop: 8 }}>
              {facts.map(([value, name]) => <View key={name} style={{ alignItems: 'center' }}><Words kind="title" as="text" colour={ink}>{value}</Words><Words kind="small" colour={ink}>{name}</Words></View>)}
            </View>
            {day && <Line placed={placed} seconds={seconds} ink={ink} ground={shape.panel ?? colours.stage} />}
          </View>
          <Button big label={day ? 'Done' : 'Next level'} tag={!day && levelIsHard(slot.n + 1) ? 'Hard' : undefined} onPress={next} />
        </Panel>
      </View>
    </Animated.View>
  );
}

/** When each piece went down, from left to right. */
function Line({ placed, seconds, ink, ground }: { placed: readonly number[]; seconds: number; ink: string; ground: string }) {
  const { colours, words } = useTheme();
  return (
    <View accessible accessibilityLabel={`${words.piece.many} placed at ${placed.map(clock).join(', ')}`} style={{ alignSelf: 'stretch', marginTop: 12, marginHorizontal: 12, paddingTop: 24 }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 11, height: 4, borderRadius: 2, backgroundColor: ink, opacity: 0.35 }} />
      {placed.map((at, i) => <View key={i} style={{ position: 'absolute', left: `${(100 * at) / Math.max(1, seconds)}%`, top: 4, marginLeft: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: colours.action, borderWidth: 3, borderColor: ground }} />)}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><Words kind="small" colour={ink}>0:00</Words><Words kind="small" colour={ink} style={{ flexShrink: 1, textAlign: 'center' }}>{`when each ${words.piece.one} went down`}</Words><Words kind="small" colour={ink}>{clock(seconds)}</Words></View>
    </View>
  );
}

/** One true thing about how it went. */
function trueThing({ helps, cells, board }: Session, { piece }: Theme['words']): string {
  const clean = !cells.includes('w');
  const helped = helps.hint + helps.ruleOut + helps.placeOne;
  if (!helped && clean) return 'No help and no mistakes.';
  if (!helped) return 'You did it all without help.';
  if (clean) return `Every ${piece.one} right the first time.`;
  return `All ${board.size} ${piece.many} have their own space.`;
}
