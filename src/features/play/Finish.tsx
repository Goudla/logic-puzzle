import { type ComponentRef, type ComponentType, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { levelIsHard, today } from '../../content/boards';
import { type Session } from '../../engine/session';
import { say, useReadFrom, useReader } from '../../lib/say';
import { type Mood, useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Icon, Life } from '../../ui/Icon';
import { Button, IconButton, Panel, TALL, Words, raised } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useWords } from '../../words';
import { MOST, worth } from '../contest/contest';
import { daysIn, doneIn, monthOf } from '../daily/month';
import { me, usePlayers } from '../players/store';
import { WAY_HOME, placeOf, slip } from '../prizes/Slipping';
import { idOf } from '../prizes/earned';
import { drawnAs, sentence } from '../prizes/use-prizes';
import { aheadOf, useProgress } from '../progress';
import { ShareAsk, useSharing } from '../share/Sharing';
import { ArrivingAs, Part, useCount } from './Arriving';
import { Confetti } from './Confetti';
import { clock, dateOf } from './clock';
import { endingOf, flawless, trueThing } from './ending';
import { type Slot, usePlay } from './store';
import type { Box } from './story';

/** The whole screen, for a moment: the character dances, one true thing is said, and one button leads on. */
export function Finish({ session, seconds, slot, still, shown, next, home }: { /** The score as it stood on the board, before the last of it was added. */ shown: number; session: Session; seconds: number; slot: Slot; still: boolean; next(): void; home(): void }) {
  const { words, colours, shape, Scene } = useTheme();
  const { w, locale } = useWords();
  const { top, bottom } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { width, height, fontScale } = useWindowDimensions();
  const progress = useProgress();
  const { streak, days, goBigger } = progress;
  const theme = useTheme();
  const { prizes, contest, ended, bigger } = usePlay((p) => p.gains);
  const won = prizes.flatMap((p) => { const drawn = drawnAs(theme, p); return drawn ? [{ ...drawn, id: idOf(p), place: placeOf(p.kind, p.n), says: p.goal.weeks ? words.week.found : w.finish.newOne[p.kind] }] : []; });
  useEffect(() => {
    say([contest && words.contest.earned(contest.lives, contest.grown, worth(contest.lives, contest.grown)), ended !== null && w.finish.timeUp(ended), ...won.map((p) => `${p.says} ${p.name}`), bigger && `${w.finish.bigger.why(bigger.after)} ${w.finish.bigger.ask}`].filter(Boolean).join(' '));
  }, [prizes, contest, ended, bigger]);
  const day = slot.kind === 'day';
  // The next board is read while this one is being celebrated.
  useEffect(() => { if (!day) void usePlay.getState().prepare({ kind: 'level', n: useProgress.getState().level }); }, [day]);
  const sharing = useSharing();
  const ending = endingOf(session);
  const mood = useComeback(ending === 'again' && !still);
  // A screen reader finds everything from the start, and a tap anywhere brings in what is still on its way.
  const reader = useReader();
  const [hurried, setHurried] = useState(false);
  const how = still || reader ? 'still' : hurried ? 'hurried' : 'inTurn';
  const earned = useEarned(how !== 'inTurn');
  // What was earned goes along to where it is kept.
  const leave = (away: () => void, to?: string) => () => { if (!still) slip(won.slice(0, SHOWN).flatMap(({ id, place, Draw }) => { const from = earned.at(id); return from ? [{ id, Draw, from, to: to ?? place }] : []; })); away(); };
  const best = Math.min(...Object.values(days).map((d) => d.seconds));
  const tight = height < 700 || fontScale > 1.2;
  // On its side a phone has room for two columns: how it went, and what it brought.
  const side = height < 420 && width > 600;
  const title = words.won[ending][session.board.seed % words.won[ending].length];
  const start = useReadFrom();
  const doneWith = day ? w.finish.dailyDone : w.finish.levelDone(slot.n);
  const large = !tight && !TALL.test(title);
  const [had] = useState(shown);
  const facts: Fact[] = day
    ? [[(part) => clock(Math.round(seconds * part)), w.finish.time], [(part) => clock(Math.round(best * part)), w.finish.best], [() => w.of(doneIn(monthOf(slot.date), days), daysIn(monthOf(slot.date)).length), w.finish.daysIn(dateOf(locale, slot.date, { month: 'long' }))]]
    : [[(part) => Math.round(had + (session.score - had) * part), w.finish.score], ...(session.bestRun ? [[up(session.bestRun), w.finish.inARow] as Fact] : []), ...(streak > 1 ? [[up(streak), w.finish.levels] as Fact] : [])];
  // On a panel the words are dark on light. Without one they stand on the stage itself.
  const ink = shape.panel ? colours.ink : colours.onStage;
  const onward = <Button big label={day ? w.done : bigger ? w.finish.bigger.no : w.finish.next} tag={!day && levelIsHard(slot.n + 1 + aheadOf(progress)) ? w.hard : undefined} onPress={leave(next, WAY_HOME)} style={{ flex: 1 }} />;
  const yes = bigger && <Button quiet big={side} label={w.finish.bigger.yes} onPress={leave(() => { goBigger(bigger.ahead); next(); }, WAY_HOME)} style={side && { flex: 1 }} />;
  // On its side the phone has no room for a button in here, so it stands beside the way on.
  const question = bigger && <Bigger after={bigger.after}>{!side && <Part waits at={parts.gains}>{yes}</Part>}</Bigger>;
  const gains = <Part at={parts.gains} style={{ alignSelf: 'stretch', alignItems: 'center' }}>{tight && question}{contest && <Points {...contest} ink={ink} />}{ended !== null && <Words colour={ink} style={{ textAlign: 'center', marginTop: 6 }}>{w.finish.timeUp(ended)}</Words>}{!!won.length && <Won all={won} ink={ink} put={earned.put} />}{!tight && question}</Part>;
  const page = (
    <View style={{ flex: 1, width: '100%', maxWidth: side ? 760 : 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: side ? 4 : 14 }}>
      {day ? <View style={{ height: 48 }} /> : <View style={{ alignSelf: 'flex-start', marginLeft: -8 }}><IconButton own icon="back" label={w.home} onPress={leave(home)} /></View>}
      <View onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1, minHeight: side ? 26 : 130 }} />
      <Panel style={{ gap: 18 }}>
        {flawless(session) && !side && <Crowd count={Math.min(session.board.size, 6)} still={still} />}
        <View style={side ? { flexDirection: 'row', alignItems: 'center', gap: 20 } : undefined}><View style={{ alignItems: 'center', gap: 6, flex: side ? 1 : undefined }}>
          <View ref={start} accessible accessibilityRole="header" accessibilityLabel={[doneWith, title, day && `${clock(seconds)} ${w.finish.time}`].filter(Boolean).join(' ')} style={{ alignItems: 'center', gap: 6 }}>
 <Part at={parts.title} style={{ alignItems: 'center', gap: 6 }}>
            <Words kind="number" colour={ink}>{doneWith}</Words>
            <Words kind="title" as="text" colour={ink} style={{ textAlign: 'center', fontSize: large ? 40 : 34, lineHeight: large ? 46 : 40 }}>{title}</Words></Part>
          </View>
          {/* Where there is little room, what the level was worth says enough. The question about bigger boards says it too. */}
          {!(tight && contest) && !bigger && <Part at={parts.truth}><Words colour={ink} style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words></Part>}
          {/* What is new comes first where the rest has to be scrolled to. */}
          {tight && !side && gains}
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 8 }}>
            {facts.map(([value, name], i) => <Part key={name} pops={!day && !i && had === session.score} at={parts.facts + i * parts.each} style={{ flex: 1, maxWidth: 120 }}><Counted value={value} name={name} at={parts.facts + i * parts.each} ink={ink} /></Part>)}
          </View>
          {!tight && !side && gains}
          {day && !won.length && <Part at={parts.gains} style={{ alignSelf: 'stretch' }}><Days date={slot.date} seconds={seconds} ink={ink} /></Part>}
        </View>{side && (contest || ended !== null || !!won.length || bigger) && <View style={{ flex: 1.1, alignItems: 'center' }}>{gains}</View>}</View>
      </Panel>
    </View>
  );
  return (
    <ArrivingAs value={how}>
    <Animated.View entering={still ? undefined : FadeIn.duration(motion.finish)} onStartShouldSetResponderCapture={() => { setHurried(true); earned.look(); return false; }} testID="finish" style={{ position: 'absolute', top, bottom, left: 0, right: 0, zIndex: 4, backgroundColor: colours.stage }}>
      {/* As wide as the screen and up behind the clock, whatever this stands in. A phone on its side has no room for it. */}
      {free.height > 100 && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: -top }}><Scene near mood={mood} ending={ending} width={width} top={top + free.top} height={free.height - (shape.panel ? 20 : 0) - (flawless(session) ? HEAD * 0.4 : 0)} still={still} /></View>}
      {!still && ending !== 'hard' && <Confetti count={ending === 'slipped' ? 12 : undefined} />}
      {!still && ending === 'hard' && <Embers count={34} width={width} height={height} />}
      {/* However little room there is, the way on stays in sight. */}
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1, overflow: 'hidden' }}>{page}</ScrollView>
      <View style={{ width: '100%', maxWidth: side ? 760 : 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 14 }}>
        {shape.panel && <View style={{ position: 'absolute', top: 0, bottom: -400, left: -width, right: -width, backgroundColor: shape.panel }} />}
        <Part waits at={parts.on} style={{ flexDirection: 'row', gap: 12 }}>
          {/* Beside the way on and with its name, so nobody takes it for settings. */}
          {day && <Share label={w.share.go} about={w.share.daily} onPress={() => sharing.ask({ daily: words.share.daily(dateOf(locale, slot.date, { day: 'numeric', month: 'long' }), clock(seconds), flawless(session)) })} />}
          {side && yes}
          {onward}
        </Part>
      </View>
      <ShareAsk {...sharing} />
    </Animated.View>
    </ArrivingAs>
  );
}

const { parts } = motion;
/** What to show while it counts up, from nought to one, and what it is. */
type Fact = readonly [value: (part: number) => string | number, name: string];
const up = (n: number) => (part: number) => Math.round(n * part);

function Counted({ value, name, at, ink }: { value: Fact[0]; name: string; at: number; ink: string }) {
  const part = useCount(at);
  return <View accessible accessibilityLabel={`${value(1)} ${name}`} style={{ alignItems: 'center' }}><Words kind="title" as="text" maxScale={1.15} oneLine colour={ink}>{value(part)}</Words><Words kind="small" colour={ink} style={{ textAlign: 'center' }}>{name}</Words></View>;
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
function Points({ lives, grown, ink }: { lives: number; grown: number; ink: string }) {
  const { colours, life, words, Growing } = useTheme();
  const points = worth(lives, grown);
  // Each life drops into the sum, then what has grown, and the sum counts up as they do.
  const sum = parts.gains + parts.sum * (lives + 1);
  const part = useCount(sum, parts.count);
  const { finish, stop } = useWords().w;
  const player = usePlayers(me);
  const total = player.contest?.points ?? 0;
  const best = !!player.best.length && total > Math.max(...player.best.map((b) => b.points));
  const soFar = best ? `${finish.soFar(total)}${stop}${finish.bestYet}` : finish.soFar(total);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${words.contest.earned(lives, grown, points)} ${soFar}`} style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 6 }}>
      {/* What each part is worth stands under it. */}
      {(lives > 0 || !grown) && <View style={{ alignItems: 'center' }}><View style={{ height: 40, flexDirection: 'row', alignItems: 'flex-end' }}>{Array.from({ length: lives }, (_, i) => <Part key={i} pops at={parts.gains + parts.sum * (i + 1)}><Life path={life} full colour={colours.life} edge={ink} size={28} /></Part>)}</View><Words kind="number" maxScale={1.3} colour={ink}>{worth(lives, 0)}</Words></View>}
      {lives > 0 && grown > 0 && <Words kind="number" colour={ink}>+</Words>}
      {grown > 0 && <View style={{ alignItems: 'center' }}><Part pops at={sum}><Growing size={40} at={grown} most={MOST} /></Part><Words kind="number" maxScale={1.3} colour={ink}>{worth(0, grown)}</Words></View>}
      {/* A sum has no answer before all of it is there. */}
      <Part at={sum} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Words kind="number" colour={ink}>{`= ${Math.round(points * part)}`}</Words><Words colour={ink}>{finish.contestPoints(points)}</Words></Part>
      <Words kind="small" colour={ink} style={{ width: '100%', textAlign: 'center' }}>{soFar}</Words>
    </View>
  );
}

/** Of what was earned at once, this many are drawn. */
const SHOWN = 3;

/** Where the things stand that were just earned. Looked up as a finger comes down, so that leaving never has to wait for it. */
function useEarned(there: boolean) {
  const [views, boxes] = [useRef(new Map<string, ComponentRef<typeof View>>()), useRef(new Map<string, Box>())];
  const look = useCallback(() => views.current.forEach((view, id) => view.measureInWindow((x, y, width, height) => { if (width) boxes.current.set(id, { x, y, width, height }); })), []);
  // And once they have all come in, for someone who presses a key.
  useEffect(() => { const timer = setTimeout(look, there ? parts.rise : parts.gains + parts.each * (SHOWN + 1) + parts.rise); return () => clearTimeout(timer); }, [look, there]);
  return {
    put: (id: string) => (view: ComponentRef<typeof View> | null) => { if (view) views.current.set(id, view); },
    look,
    at: (id: string) => boxes.current.get(id),
  };
}

/** Something just earned. */
function Won({ all, ink, put }: { put(id: string): (view: ComponentRef<typeof View> | null) => void; all: readonly { readonly id: string; readonly name: string; readonly Draw: ComponentType<{ size: number }>; readonly says: string }[]; ink: string }) {
  const { colours, shape } = useTheme();
  const { comma, finish: { newOnes } } = useWords().w;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink }}>
      {all.slice(0, SHOWN).map(({ id, Draw }, i) => <Part key={id} pops at={parts.gains + parts.each * i}><View ref={put(id)} collapsable={false}><Draw size={all.length > 1 ? 52 : 64} /></View></Part>)}
      <View style={{ flexShrink: 1 }}><Words kind="number" colour={ink}>{all.length > 1 ? newOnes : all[0].says}</Words><Words colour={ink}>{sentence(all.map((p) => p.name).join(comma))}</Words></View>
    </View>
  );
}

/** Asked now and then of someone who needs no help. The way on beside it is the no. */
function Bigger({ after, children }: { after: number; children: ReactNode }) {
  const { colours, shape } = useTheme();
  const { why, ask } = useWords().w.finish.bigger;
  return (
    <View testID="bigger" style={{ alignSelf: 'stretch', gap: 10, marginTop: 10, padding: 14, borderRadius: 20, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink }}>
      <View style={{ gap: 2 }}><Words kind="number">{why(after)}</Words><Words>{ask}</Words></View>
      {children}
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
