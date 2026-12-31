import { type ComponentType, useEffect, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { levelIsHard, today } from '../../content/boards';
import type { Kind } from '../../content/prizes';
import { type Session } from '../../engine/session';
import { say, useReadFrom } from '../../lib/say';
import { type Mood, useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Icon, Life } from '../../ui/Icon';
import { Button, IconButton, Panel, TALL, Words, raised } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { daysIn, doneIn, monthOf } from '../daily/month';
import { me, usePlayers } from '../players/store';
import { drawnAs, sentence } from '../prizes/use-prizes';
import { useProgress } from '../progress';
import { ShareAsk, useSharing } from '../share/Sharing';
import { Confetti } from './Confetti';
import { clock, dateOf } from './clock';
import { endingOf, flawless, trueThing } from './ending';
import { type Slot, usePlay } from './store';

/** The whole screen, for a moment: the character dances, one true thing is said, and one button leads on. */
export function Finish({ session, seconds, slot, still, next, home }: { session: Session; seconds: number; slot: Slot; still: boolean; next(): void; home(): void }) {
  const { words, colours, shape, Scene } = useTheme();
  const { w, locale } = useWords();
  const { top } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { width, height, fontScale } = useWindowDimensions();
  const { streak, days } = useProgress();
  const theme = useTheme();
  const { prizes, contest, ended } = usePlay((p) => p.gains);
  const won = prizes.flatMap((p) => { const drawn = drawnAs(theme, p); return drawn ? [{ ...drawn, kind: p.kind }] : []; });
  useEffect(() => {
    say([contest && words.contest.earned(contest.lives, contest.times, contest.lives * contest.times), ended !== null && w.finish.timeUp(ended), ...won.map((p) => `${w.finish.newOne[p.kind]} ${p.name}`)].filter(Boolean).join(' '));
  }, [prizes, contest, ended]);
  const day = slot.kind === 'day';
  const sharing = useSharing();
  const ending = endingOf(session);
  const mood = useComeback(ending === 'again' && !still);
  const best = Math.min(...Object.values(days).map((d) => d.seconds));
  const tight = height < 700 || fontScale > 1.2;
  const title = words.won[ending][session.board.seed % words.won[ending].length];
  const start = useReadFrom();
  const doneWith = day ? w.finish.dailyDone : w.finish.levelDone(slot.n);
  const large = !tight && !TALL.test(title);
  const facts: [string | number, string][] = day
    ? [[clock(seconds), w.finish.time], [clock(best), w.finish.best], [w.of(doneIn(monthOf(slot.date), days), daysIn(monthOf(slot.date)).length), w.finish.daysIn(dateOf(locale, slot.date, { month: 'long' }))]]
    : [[session.score, w.finish.score], [session.bestRun, w.finish.inARow], ...(streak > 1 ? [[streak, w.finish.levels] as [number, string]] : [])];
  // On a panel the words are dark on light. Without one they stand on the stage itself.
  const ink = shape.panel ? colours.ink : colours.onStage;
  const onward = <Button big label={day ? w.done : w.finish.next} tag={!day && levelIsHard(slot.n + 1) ? w.hard : undefined} onPress={next} style={{ flex: 1 }} />;
  const gains = <>{contest && <Points {...contest} ink={ink} />}{ended !== null && <Words colour={ink} style={{ textAlign: 'center', marginTop: 6 }}>{w.finish.timeUp(ended)}</Words>}{!!won.length && <Won all={won} ink={ink} />}</>;
  const page = (
    <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 14 }}>
      {day ? <View style={{ height: 48 }} /> : <View style={{ alignSelf: 'flex-start', marginLeft: -8 }}><IconButton own icon="back" label={w.home} onPress={home} /></View>}
      <View onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1, minHeight: 130 }} />
      <Panel style={{ gap: 18 }}>
        {flawless(session) && <Crowd count={Math.min(session.board.size, 6)} still={still} />}
        <View style={{ alignItems: 'center', gap: 6 }}>
          <View ref={start} accessible accessibilityRole="header" accessibilityLabel={[doneWith, title, day && `${clock(seconds)} ${w.finish.time}`].filter(Boolean).join(' ')} style={{ alignItems: 'center', gap: 6 }}>
            <Words kind="number" colour={ink}>{doneWith}</Words>
            <Words kind="title" as="text" colour={ink} style={{ textAlign: 'center', fontSize: large ? 40 : 34, lineHeight: large ? 46 : 40 }}>{title}</Words>
          </View>
          {/* Where there is little room, what the level was worth says enough. */}
          {!(tight && contest) && <Words colour={ink} style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words>}
          {/* What is new comes first where the rest has to be scrolled to. */}
          {tight && gains}
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 8 }}>
            {facts.map(([value, name]) => <View key={name} accessible accessibilityLabel={`${value} ${name}`} style={{ flex: 1, maxWidth: 120, alignItems: 'center' }}><Words kind="title" as="text" maxScale={1.15} oneLine colour={ink}>{value}</Words><Words kind="small" colour={ink} style={{ textAlign: 'center' }}>{name}</Words></View>)}
          </View>
          {!tight && gains}
          {day && !won.length && <Days date={slot.date} seconds={seconds} ink={ink} />}
        </View>
      </Panel>
    </View>
  );
  return (
    <Animated.View entering={still ? undefined : FadeIn.duration(motion.finish)} testID="finish" style={{ position: 'absolute', inset: 0, zIndex: 4, backgroundColor: colours.stage }}>
      {/* As wide as the screen and up behind the clock, whatever this stands in. */}
      {free.height > 0 && <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -width / 2, width, top: -top }}><Scene near mood={mood} width={width} top={top + free.top} height={free.height - (shape.panel ? 20 : 0) - (flawless(session) ? HEAD * 0.4 : 0)} still={still} /></View>}
      {!still && ending !== 'hard' && <Confetti count={ending === 'slipped' ? 12 : undefined} />}
      {!still && ending === 'hard' && <Embers count={34} width={width} height={height} />}
      {/* However little room there is, the way on stays in sight. */}
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1, overflow: 'hidden' }}>{page}</ScrollView>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14 }}>
        {shape.panel && <View style={{ position: 'absolute', top: 0, bottom: -400, left: -width, right: -width, backgroundColor: shape.panel }} />}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {/* Beside the way on and with its name, so nobody takes it for settings. */}
          {day && <Share label={w.share.go} about={w.share.daily} onPress={() => sharing.ask({ daily: words.share.daily(dateOf(locale, slot.date, { day: 'numeric', month: 'long' }), clock(seconds), flawless(session)) })} />}
          {onward}
        </View>
      </View>
      <ShareAsk {...sharing} />
    </Animated.View>
  );
}

function Share({ label, about, onPress }: { label: string; about: string; onPress(): void }) {
  const { colours, shape } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={about} onPress={onPress} style={({ pressed }) => [{ width: 104, minHeight: 72, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 4, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink }, raised(shape, colours.ink, pressed)]}>
      <Icon name="share" size={26} colour={colours.ink} />
      <Words kind="small" oneLine maxScale={1.15}>{label}</Words>
    </Pressable>
  );
}

/** What the level was worth in the contest, worked out in front of you. */
function Points({ lives, times, ink }: { lives: number; times: number; ink: string }) {
  const { colours, life, words } = useTheme();
  const { finish, stop } = useWords().w;
  const player = usePlayers(me);
  const total = player.contest?.points ?? 0;
  const best = !!player.best.length && total > Math.max(...player.best.map((b) => b.points));
  const soFar = best ? `${finish.soFar(total)}${stop}${finish.bestYet}` : finish.soFar(total);
  return (
    <View accessible accessibilityLabel={`${words.contest.earned(lives, times, lives * times)} ${soFar}`} style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 6 }}>
      <View style={{ flexDirection: 'row' }}>{Array.from({ length: lives }, (_, i) => <Life key={i} path={life} full colour={colours.life} edge={ink} size={24} />)}</View>
      <Words kind="number" colour={ink}>{`× ${times} = ${lives * times}`}</Words>
      <Words colour={ink}>{finish.contestPoints(lives * times)}</Words>
      <Words kind="small" colour={ink} style={{ width: '100%', textAlign: 'center' }}>{soFar}</Words>
    </View>
  );
}

/** Something just earned. */
function Won({ all, ink }: { all: readonly { readonly name: string; readonly Draw: ComponentType<{ size: number }>; readonly kind: Kind }[]; ink: string }) {
  const { colours, shape } = useTheme();
  const { comma, finish: { newOne, newOnes } } = useWords().w;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink }}>
      {all.slice(0, 3).map(({ name, Draw }) => <Draw key={name} size={all.length > 1 ? 52 : 64} />)}
      <View style={{ flexShrink: 1 }}><Words kind="number" colour={ink}>{all.length > 1 ? newOnes : newOne[all[0].kind]}</Words><Words colour={ink}>{sentence(all.map((p) => p.name).join(comma))}</Words></View>
    </View>
  );
}

/** How many earlier days stand beside this one. */
const EARLIER = 5;
const TALLEST = 46;

/** This day's time beside the player's own earlier ones. Shorter is faster. */
function Days({ date, seconds, ink }: { date: string; seconds: number; ink: string }) {
  const { colours, shape, type: { number: strong } } = useTheme();
  const { w, locale } = useWords();
  const { days } = useProgress();
  const earlier = Object.keys(days).filter((d) => d < date).sort().slice(-EARLIER);
  if (!earlier.length) return <Words kind="small" colour={ink} style={{ textAlign: 'center', marginTop: 8 }}>{w.finish.first}</Words>;
  const bars = [...earlier.map((d) => ({ date: d, took: days[d].seconds, now: false })), { date, took: seconds, now: true }];
  const named = (month: 'short' | 'numeric', now = w.finish.todayShort) => bars.map((b) => (b.date === today() ? now : dateOf(locale, b.date, { day: 'numeric', month })));
  // Under a narrow bar there is room for `2 Mar`, not for `2 de mar.` or `3月 2日`.
  const names = named('short').some((name) => name.replace(/[\u3000-\uffff]/g, '___').length > 6) ? named('numeric') : named('short');
  const longest = Math.max(1, ...bars.map((b) => b.took));
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 10, gap: 2 }}>
      <Words kind="small" as="text" colour={ink} style={{ textAlign: 'center' }}>{w.finish.yourDays}</Words>
      <View testID="days" accessible accessibilityLabel={w.finish.times(named('short', w.today).map((name, i) => `${name} ${clock(bars[i].took)}`).join(', '))} style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
        {bars.map(({ date: day, took, now }, i) => (
          <View key={day} style={{ flex: 1, maxWidth: 64, alignItems: 'center' }}>
            <Words kind="small" as="text" maxScale={1.4} oneLine colour={ink} style={now ? strong : undefined}>{clock(took)}</Words>
            <View style={{ alignSelf: 'stretch', height: Math.max(8, (TALLEST * took) / longest), borderRadius: 7, borderWidth: shape.edge ? 2.5 : 0, borderColor: ink, backgroundColor: now ? colours.action : colours.line }} />
            <Words kind="small" as="text" maxScale={1.15} oneLine colour={ink} style={now ? strong : undefined}>{names[i]}</Words>
          </View>
        ))}
      </View>
    </View>
  );
}

/** After another go it starts out glum, and then sees what you did. */
function useComeback(on: boolean): Mood {
  const [glum, setGlum] = useState(on);
  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => setGlum(false), motion.comeback);
    return () => clearTimeout(timer);
  }, [on]);
  return glum ? 'sad' : 'happy';
}

const HEAD = 46;

/** The pieces come to look over the edge of the panel, for a board done with no help and no mistakes. */
function Crowd({ count, still }: { count: number; still: boolean }) {
  return (
    <View pointerEvents="none" aria-hidden testID="crowd" style={{ position: 'absolute', zIndex: -1, left: 0, right: 0, top: -20 - HEAD * 0.56, height: HEAD, flexDirection: 'row', justifyContent: 'space-evenly' }}>
      {Array.from({ length: count }, (_, i) => <Peek key={i} i={i} still={still} />)}
    </View>
  );
}

function Peek({ i, still }: { i: number; still: boolean }) {
  const { Piece } = useTheme();
  const up = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    const { wait, step, rise, bob } = motion.crowd;
    up.value = withDelay(wait + ((i * 3) % 5) * step, withSequence(withTiming(1.15, { duration: rise, easing: Easing.out(Easing.quad) }), withRepeat(withTiming(0.9, { duration: bob }), -1, true)));
  }, [up, i, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - up.value) * HEAD }] }));
  return <Animated.View style={style}><Piece mood="happy" size={HEAD} still={still} /></Animated.View>;
}
