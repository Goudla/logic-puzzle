import { router } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { ZoomIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Hint, clashes, findHint, starved, takeHint, untouched } from '../../engine/session';
import { feel, utter, warmUp } from '../../lib/feedback';
import { say, useReader } from '../../lib/say';
import { useTheme } from '../../theme';
import { Life } from '../../ui/Icon';
import { Button, Panel, Screen, Words } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import { Board, type Pointer } from '../play/Board';
import { Builds, Comes, useBuild } from '../play/Building';
import { hintButton, hintWords } from '../play/hint-words';
import { pointerOf } from '../play/pointing';
import { ANY_PAIR, DOUBLE_TAP, SLOW_DOUBLE_TAP, type Spot, twoTaps } from '../play/two-taps';
import { brokenRules, places } from '../play/why';
import { Sign } from '../play/Key';
import { useForgivingBack } from '../play/use-back';
import { useWords } from '../../words';
import { useProgress } from '../progress';
import { Switch } from '../settings/SettingRows';
import { Finger } from './Finger';
import { type Lesson, begin, crossOut, forgive, howFar, isDone, land, next, stepOf } from './lesson';

/** What the row with the switch takes, with the gap under it. */
const OFFER = 72;

/** The first lesson, by doing: tiny boards, one thing at a time, and a wrong try costs nothing. */
export function LearnScreen({ again }: { /** Opened from settings, over whatever was there. */ again: boolean }) {
  const theme = useTheme();
  const { colours, words, Piece, shape } = theme;
  const { w } = useWords();
  const { settings, change, rulesSeen } = useProgress();
  const still = useLessMotion() || settings.lessMovement;
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [lesson, setLesson] = useState(begin);
  const [hint, setHint] = useState<Hint | null>(null);
  const [over, setOver] = useState(false);
  // It stands where Hint was, so the second half of a double press isn't meant for it.
  const ready = useAfter(!!hint, motion.guard);
  const calm = useAfter(!hint, motion.guard);
  const ended = useAfter(over, motion.guard);
  const goBack = useForgivingBack();
  const { session, slip, half } = lesson;
  const { now: building, stands, hurry: finish } = useBuild(session.board, untouched(session), still, !untouched(session));
  const touch = () => { goBack(); finish(); };
  // It can still be the first of two, so nothing is said until that is known.
  const nearly = useAfter(half, DOUBLE_TAP + 60);
  // Not every finger is quick. After two single taps where it takes a pair, any pair counts in here. The boards keep their time unless the player asks for more at the end.
  const singles = useRef(0);
  const [slow, setSlow] = useState(false);
  const [remind, setRemind] = useState(false);
  const [taps] = useState(() => twoTaps<Lesson>());
  const now = useRef(lesson);
  const step = stepOf(lesson);
  const { at, of } = howFar(lesson);
  const done = isDone(lesson);

  const move = (to: Lesson) => {
    setRemind(false);
    if (to === now.current) return;
    now.current = to;
    setLesson(to);
    setHint(null);
  };

  useEffect(() => { warmUp([...Object.values(theme.sounds), ...Object.values(theme.voice).flat()]); }, [theme]);
  useEffect(() => {
    const { kind } = session.event;
    if (!session.turn || kind === 'start' || kind === 'goOn' || kind === 'restart' || kind === 'undo') return;
    feel(kind, theme.sounds, settings);
    if (kind === 'right' || kind === 'wrong' || kind === 'won') utter(kind === 'right' ? 'land' : kind, theme.voice, settings);
  }, [session.turn, session.board]);

  const reader = useReader();
  const onward = () => { const to = next(now.current); if (to) move(to); else setOver(true); };
  // A tap goes on at once, but not the last one of the step itself.
  const hurry = useAfter(done && !over, motion.guard);
  // On to the next step once this one has been seen to be done.
  useEffect(() => {
    if (!done || over || reader) return;
    const timer = setTimeout(onward, motion.read(words.lesson.done[step.says]));
    return () => clearTimeout(timer);
  }, [done, at, over, reader]);
  // Where the dashed squares are, for someone who can't see them.
  useEffect(() => { say(step.kind === 'alone' ? '' : w.learn.marked(places(session, step.kind === 'place' ? [step.cell] : step.cells, w))); }, [at, lesson.astray]);
  // The words point at what lights up. Said aloud, it needs its name.
  useEffect(() => { const none = slip && 'cells' in session.event ? starved(session, session.event.cells[0]) : null; if (none) say(words.hints.unit(none)); }, [slip, session.turn]);

  const cross = (cells: readonly number[], on: boolean) => { if (hint) setHint(null); else move(crossOut(now.current, cells, on)); };
  const put = (cell: number) => { taps.forget(); move(land(now.current, cell)); };
  const tap = (cell: number, spot?: Spot, down = Date.now()) => {
    // Where there is only crossing out to do, two quick taps are two taps.
    if (step.kind === 'cross') return cross([cell], true);
    const landing = step.kind === 'place' && step.cell === cell;
    const first = taps.second(cell, spot, down, landing && (slow || singles.current > 1) ? ANY_PAIR : settings.slowerTaps ? SLOW_DOUBLE_TAP : DOUBLE_TAP);
    if (first && landing && down - first.at >= DOUBLE_TAP) setSlow(true);
    if (!first && landing) singles.current += 1;
    // The first tap may have left a cross. The two are one act, so that goes.
    if (first) { now.current = { ...first.before, session: { ...first.before.session, turn: now.current.session.turn } }; return move(land(now.current, first.cell)); }
    taps.first(cell, spot, Date.now(), now.current, down);
    cross([cell], now.current.session.cells[cell] === '.');
  };
  const leave = () => {
    rulesSeen();
    if (again && router.canGoBack()) router.back();
    else router.replace(again ? '/' : '/play/1');
  };

  const beside = screen.width > screen.height;
  const tall = screen.height - insets.top - insets.bottom;
  // The rules keep their words where there is room for them above the button.
  const both = !beside && tall > 720 && screen.fontScale < 1.25;
  const { size } = session.board;
  // Large text takes more lines, and the board makes room for them.
  const larger = Math.min(tall < 640 ? 0.35 : 0.6, Math.max(0, screen.fontScale - 1)) * 300;
  const width = Math.floor(Math.min(beside ? 560 : 420, screen.width - 48, beside ? tall - 60 : Math.max(over && slow ? 120 : tall < 640 ? 176 : 200, tall - (screen.fontScale < 1.25 ? 376 : 330) - larger - (both ? 108 : over && slow ? OFFER : 0))));
  const cell = width / size;
  const alone = step.kind === 'alone';
  const todo = step.kind === 'cross' ? step.cells.filter((c) => session.cells[c] === '.') : [];
  // Where no piece shows what is wrong, it is because a line or a region would have no room left.
  const tried = slip && 'cells' in session.event ? session.event.cells : [];
  const clashing = clashes(session).map((c) => c.with);
  const cramped = slip && !clashing.length ? starved(session, tried[0]) : null;
  const wrongPlace: Pointer = { lit: [...tried, ...clashing, ...(cramped?.cells ?? [])], look: cramped?.cells ?? clashing, out: [], gone: (cramped?.cells ?? []).filter((c) => session.cells[c] === '.'), fix: [], preview: false };
  const says = over ? (again ? w.learn.allThere : words.lesson.over)
    : remind ? `${words.needs.title} ${words.needs.rules.join(', ')}.`
    : slip ? `${cramped ? words.lesson.cramped[cramped.kind] : brokenRules(session, words)} ${w.learn.another}`
    : done ? words.lesson.done[step.says]
    : nearly ? w.learn.onceMore
    : lesson.astray ? w.learn.astray(step.kind === 'cross' && todo.length > 1)
    : hint ? hintWords(hint, words, w) : (reader && words.lesson.spoken[step.says]) || words.lesson.steps[step.says];

  // Squares light up on what is there.
  const pointer: Pointer | null = over || done || !stands ? null
    : slip ? wrongPlace
    : hint ? pointerOf(hint, session)
    : step.kind === 'place' ? { lit: session.board.regions.flatMap((r, i) => (r === session.board.regions[step.cell] ? [i] : [])), look: [], out: [], gone: [], place: step.cell, fix: [], preview: false }
    : step.kind === 'cross' ? { lit: [...step.cells, step.by], look: [step.by], out: todo, gone: [], fix: [], preview: false } : null;

  // Over what is read and what is played, and never over a button.
  const hurries = done && !over && hurry && !reader && <Pressable accessible={false} onPress={onward} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />;
  const board = (
    <View style={{ alignSelf: 'center' }}>
      <Board board={session.board} cells={session.cells} width={width} event={session.event} pointer={pointer} patterns={settings.patterns} still={still} rising={building !== 'no'} won={session.status === 'won'} locked={over || done}
        upset={slip ? clashing : undefined} glad={step.kind === 'cross' && done ? [step.by] : undefined}
        onTap={tap} onPlace={put} anywhere={step.kind === 'cross'} onNote={(cells, on) => { taps.forget(); cross(cells, on || step.kind === 'cross'); }} onPass={() => feel('pass', theme.sounds, settings)} onTouch={touch} />
      {pointer && !hint && !alone && <Finger still={still} key={at} path={step.kind === 'place' ? [step.cell] : step.says === 'drag' && todo.length === step.cells.length ? step.cells : todo.slice(0, 1)} twice={step.kind === 'place'} cell={cell} size={size} />}
      {hurries}
    </View>
  );
  const teacher = (
    <Comes at={motion.build.bar} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {/* Large words take the whole width instead. */}
      {screen.fontScale < 1.25 && <Piece mood={slip ? 'wrong' : done || over ? 'happy' : 'calm'} size={beside ? 72 : 86} still={still} />}
      <View style={{ flex: 1, minHeight: 132, justifyContent: 'center', borderRadius: 22, borderWidth: shape.edge || 2, borderColor: colours.ink, backgroundColor: colours.card, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Fresh still={still} of={`${says} ${lesson.astray}`}><Words live maxScale={tall < 640 ? 1.35 : 1.6} style={{ fontSize: 18, lineHeight: 24 }}>{says}</Words></Fresh>
        {over && !again && <View style={{ flexDirection: 'row', marginTop: 2, marginLeft: -4 }}>{[0, 1, 2].map((i) => <Life key={i} path={theme.life} full size={28} colour={colours.life} edge={colours.ink} />)}</View>}
      </View>
      {hurries}
    </Comes>
  );
  const rules = <Learnt upTo={at} still={still} titled={both} />;
  const offer = over && slow && (
    <View style={beside && { borderRadius: 16, paddingHorizontal: 16, backgroundColor: colours.card }}>
      <Switch name={w.options.slowTaps} about={w.options.slowTapsAbout} on={settings.slowerTaps} flip={() => change({ slowerTaps: !settings.slowerTaps })} />
    </View>
  );
  const button = over ? <Button big label={again ? w.learn.toGame : w.learn.toFirst} onPress={() => { if (ended) leave(); }} />
    : hint ? <Button big label={hintButton(hint, words, w)} onPress={() => { if (ready) move({ ...now.current, session: takeHint(now.current.session, hint) }); }} />
    : reader && done ? <Button big label={w.learn.next} onPress={onward} />
    : alone ? <Button big icon="hint" label={w.hint} off={done} onPress={() => { if (done || !calm) return; const l = forgive(now.current); move(l); setHint(findHint(l.session, true)); }} style={both ? undefined : { flex: 1 }} /> : null;
  const buttons = (
    <Panel off={beside} style={{ minHeight: 94, justifyContent: 'center' }}><Comes at={motion.build.helpers} style={{ gap: 12 }}>
      {!button || both ? <>{offer || rules}{button}</>
        : alone && !hint && !over && !(reader && done) ? <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Signs beside={beside} tell={() => setRemind(true)} />{button}</View>
        : <>{offer}{button}</>}
    </Comes></Panel>
  );
  const top = <Comes at={motion.build.bar}><Dots at={over ? of : at} of={of} close={over ? undefined : again ? w.close : w.skip} leave={leave} /></Comes>;
  return (
    <Builds value={building}>
    <Screen wide={beside} colour={colours.table}>
      {beside ? (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 }}>{board}<View style={{ flex: 1, maxWidth: 440, gap: 18 }}>{top}{teacher}{buttons}</View></View>
      ) : (
        <>{top}<View style={{ flex: 0.5, minHeight: 6 }} />{teacher}<View style={{ flex: 0.6, minHeight: 14 }} />{board}<View style={{ flex: 1, minHeight: 34 }} />{buttons}</>
      )}
    </Screen>
    </Builds>
  );
}

/** One dot a step, filled when it is done. */
function Dots({ at, of, close, leave }: { at: number; of: number; close?: string; leave(): void }) {
  const { colours } = useTheme();
  const { learn } = useWords().w;
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingTop: 10 }}>
      <Words kind="heading" maxScale={1.15} colour={colours.onTable}>{learn.title}</Words>
      <View accessible accessibilityLabel={learn.step(Math.min(at + 1, of), of)} style={{ flexDirection: 'row', gap: 7 }}>
        {Array.from({ length: of }, (_, i) => <View key={i} style={{ width: i === at ? 24 : 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colours.onTable, backgroundColor: i < at ? colours.action : i === at ? colours.onTable : 'transparent' }} />)}
      </View>
      {close && <Pressable accessibilityRole="button" onPress={leave} style={({ pressed }) => ({ position: 'absolute', right: -6, top: 4, minWidth: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Words colour={colours.onTable} maxScale={1.3} style={{ textDecorationLine: 'underline' }}>{close}</Words></Pressable>}
    </View>
  );
}

/** The steps that are about each rule of the key. */
const TAUGHT: readonly (readonly number[])[] = [[2, 3, 6], [0, 1], [4, 6]];

/** The rules of the map key on one strip. The one being taught lights up, so the key is an old friend on the first real board. */
function Learnt({ upTo, still, titled }: { upTo: number; still: boolean; titled: boolean }) {
  const { colours, words, shape } = useTheme();
  const { learn } = useWords().w;
  return (
    <View style={{ borderRadius: 20, borderWidth: shape.edge || 2, borderColor: colours.ink, backgroundColor: colours.key, padding: 4 }}>
      {titled && <Words kind="number" style={{ textAlign: 'center' }}>{words.needs.title}</Words>}
      <View style={{ minHeight: 78, flexDirection: 'row', gap: 4 }}>
      {TAUGHT.map((steps, rule) => {
        const [known, now] = [upTo >= steps[0], steps.includes(upTo)];
        const ink = now ? colours.onAction : colours.ink;
        return (
          <Animated.View key={`${rule} ${known}`} entering={!still && upTo === steps[0] ? ZoomIn.duration(motion.card) : undefined} accessible accessibilityLabel={known ? [words.needs.rules[rule], now && learn.now].filter(Boolean).join(', ') : learn.later} style={{ flex: 1, alignItems: 'center', justifyContent: known ? 'flex-start' : 'center', gap: 4, paddingHorizontal: 3, paddingVertical: 6, borderRadius: 14, backgroundColor: now ? colours.action : 'transparent' }}>
            <View style={{ opacity: known ? 1 : 0.35 }}><Sign rule={rule} ink={ink} size={known ? 24 : 34} /></View>
            {known && <Words kind="small" maxScale={1.25} colour={ink} style={{ textAlign: 'center', lineHeight: 18 }}>{words.needs.rules[rule]}</Words>}
          </Animated.View>
        );
      })}
      </View>
    </View>
  );
}

/** Fades in what was just said. The words themselves stay one and the same, so a screen reader hears each change. */
function Fresh({ of, still, children }: { of: string; still: boolean; children: ReactNode }) {
  const seen = useSharedValue(1);
  useEffect(() => { if (still) return; seen.value = 0.15; seen.value = withTiming(1, { duration: motion.card }); }, [of, still, seen]);
  return <Animated.View style={useAnimatedStyle(() => ({ opacity: seen.value }))}>{children}</Animated.View>;
}

/** The same three signs, small, once the words are known. A press says them again. */
function Signs({ beside, tell }: { beside: boolean; tell(): void }) {
  const { colours, words, shape } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${useWords().w.playing.rules} ${words.needs.title} ${words.needs.rules.join(', ')}`} onPress={tell} style={{ flexDirection: 'row', gap: 12, height: 56, paddingHorizontal: 14, alignItems: 'center', borderRadius: 16, borderWidth: shape.edge || 2, borderColor: colours.ink, backgroundColor: beside ? colours.card : colours.key }}>
      {[0, 1, 2].map((rule) => <Sign key={rule} rule={rule} ink={colours.ink} size={24} />)}
    </Pressable>
  );
}
