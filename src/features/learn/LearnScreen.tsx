import { router } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { ZoomIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Hint, clashes, findHint, starved, takeHint } from '../../engine/session';
import { feel, utter, warmUp } from '../../lib/feedback';
import { say } from '../../lib/say';
import { useTheme } from '../../theme';
import { Life } from '../../ui/Icon';
import { Button, Panel, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import { Board, type Pointer } from '../play/Board';
import { hintButton, hintWords, unitName } from '../play/hint-words';
import { pointerOf } from '../play/pointing';
import { DOUBLE_TAP, SLOW_DOUBLE_TAP, type Spot, twoTaps } from '../play/two-taps';
import { brokenRules, places } from '../play/why';
import { Sign } from '../play/Key';
import { useForgivingBack } from '../play/use-back';
import { useProgress } from '../progress';
import { Finger } from './Finger';
import { type Lesson, begin, crossOut, forgive, howFar, isDone, land, next, stepOf } from './lesson';
import { doneWords, stepWords } from './words';

/** The first lesson, by doing: tiny boards, one thing at a time, and a wrong try costs nothing. */
export function LearnScreen({ again }: { /** Opened from settings, over whatever was there. */ again: boolean }) {
  const theme = useTheme();
  const { colours, words, Piece, shape } = theme;
  const { settings, change, rulesSeen } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [lesson, setLesson] = useState(begin);
  const [hint, setHint] = useState<Hint | null>(null);
  const [over, setOver] = useState(false);
  // It stands where Hint was, so the second half of a double press isn't meant for it.
  const ready = useAfter(!!hint, motion.guard);
  const touch = useForgivingBack();
  const { session, slip, half } = lesson;
  // It can still be the first of two, so nothing is said until that is known.
  const nearly = useAfter(half, DOUBLE_TAP + 60);
  // Not every finger is quick. After two single taps where it takes a pair, a slow pair counts too, here and on every board.
  const singles = useRef(0);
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
    if (!session.turn || kind === 'start' || kind === 'redo' || kind === 'goOn' || kind === 'restart' || kind === 'undo') return;
    feel(kind, theme.sounds, settings);
    if (kind === 'right' || kind === 'wrong' || kind === 'won') utter(kind === 'right' ? 'land' : kind, theme.voice, settings);
  }, [session.turn, session.board]);

  const onward = () => { const to = next(now.current); if (to) move(to); else setOver(true); };
  // A tap goes on at once, but not the last one of the step itself.
  const hurry = useAfter(done && !over, motion.guard);
  // On to the next step once this one has been seen to be done.
  useEffect(() => {
    if (!done || over) return;
    const timer = setTimeout(onward, session.status === 'won' ? motion.admire : motion.step);
    return () => clearTimeout(timer);
  }, [done, at, over]);
  // Where the dashed squares are, for someone who can't see them.
  useEffect(() => { say(step.kind === 'alone' ? `Every square has an action to place a ${words.piece.one}.` : `Marked: ${places(session, step.kind === 'place' ? [step.cell] : step.cells)}`); }, [at, lesson.astray]);

  const cross = (cells: readonly number[], on: boolean) => { if (hint) setHint(null); else move(crossOut(now.current, cells, on)); };
  const put = (cell: number) => { taps.forget(); move(land(now.current, cell)); };
  const tap = (cell: number, spot?: Spot, down = Date.now()) => {
    // Where there is only crossing out to do, two quick taps are two taps.
    if (step.kind === 'cross') return cross([cell], true);
    const landing = step.kind === 'place' && step.cell === cell;
    const first = taps.second(cell, spot, down, landing && singles.current > 1 ? SLOW_DOUBLE_TAP : settings.slowTaps ? SLOW_DOUBLE_TAP : DOUBLE_TAP);
    if (first && landing && down - first.at >= DOUBLE_TAP) change({ slowTaps: true });
    if (!first && landing) singles.current += 1;
    // The first tap may have left a cross. The two are one act, so that goes.
    if (first) { now.current = { ...first.before, session: { ...first.before.session, turn: now.current.session.turn } }; return move(land(now.current, first.cell)); }
    taps.first(cell, spot, Date.now(), now.current);
    cross([cell], now.current.session.cells[cell] === '.');
  };
  const leave = () => {
    rulesSeen();
    if (again && router.canGoBack()) router.back();
    else router.replace(again ? '/' : '/play/1');
  };

  const beside = screen.width > screen.height;
  const tall = screen.height - insets.top - insets.bottom;
  const { size } = session.board;
  // Large text takes more lines, and the board makes room for them.
  const larger = Math.min(tall < 640 ? 0.35 : 0.6, Math.max(0, screen.fontScale - 1)) * 300;
  const width = Math.floor(Math.min(beside ? 560 : 420, screen.width - 48, beside ? tall - 60 : Math.max(200, tall - 376 - larger)));
  const cell = width / size;
  const alone = step.kind === 'alone';
  const todo = step.kind === 'cross' ? step.cells.filter((c) => session.cells[c] === '.') : [];
  // Where no piece shows what is wrong, it is because a line or a region would have no room left.
  const tried = slip && 'cells' in session.event ? session.event.cells : [];
  const clashing = clashes(session).map((c) => c.with);
  const cramped = slip && !clashing.length ? starved(session, tried[0]) : null;
  const wrongPlace: Pointer = { lit: [...tried, ...clashing, ...(cramped?.cells ?? [])], look: cramped?.cells ?? clashing, out: [], gone: (cramped?.cells ?? []).filter((c) => session.cells[c] === '.'), fix: [], preview: false };
  const says = over ? (again ? 'That is all there is to it.' : `You know it all! From now on a wrong try costs a ${words.life}. You have three:`)
    : slip ? `${cramped ? `Now ${unitName(theme, cramped)} has no room for a ${words.piece.one}. Look at its squares.` : brokenRules(session, words)} No harm done. Try another.`
    : done ? doneWords(step, words)
    : remind ? `${words.needs.title} ${words.needs.rules.join(', ')}.`
    : nearly ? 'One more tap, quickly!'
    : lesson.astray ? `Not there yet. Use the dashed square${step.kind === 'cross' && todo.length > 1 ? 's' : ''}.`
    : hint ? hintWords(theme, hint) : stepWords(step, words);

  const pointer: Pointer | null = over || done ? null
    : slip ? wrongPlace
    : hint ? pointerOf(hint, session)
    : step.kind === 'place' ? { lit: session.board.regions.flatMap((r, i) => (r === session.board.regions[step.cell] ? [i] : [])), look: [], out: [], gone: [], place: step.cell, fix: [], preview: false }
    : step.kind === 'cross' ? { lit: [...step.cells, step.by], look: [step.by], out: todo, gone: [], fix: [], preview: false } : null;

  const board = (
    <View style={{ alignSelf: 'center' }}>
      <Board board={session.board} cells={session.cells} width={width} event={session.event} pointer={pointer} patterns={settings.patterns} still={still} won={session.status === 'won'} locked={over || done}
        upset={slip ? clashing : undefined} glad={step.kind === 'cross' && done ? [step.by] : undefined}
        onTap={tap} onPlace={put} anywhere={step.kind === 'cross'} onNote={(cells, on) => { taps.forget(); cross(cells, on || step.kind === 'cross'); }} onPass={() => feel('pass', theme.sounds, settings)} onTouch={touch} />
      {pointer && !hint && !alone && <Finger still={still} key={at} path={step.kind === 'place' ? [step.cell] : step.says === 'drag' && todo.length === step.cells.length ? step.cells : todo.slice(0, 1)} twice={step.kind === 'place'} cell={cell} size={size} />}
    </View>
  );
  const teacher = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Piece mood={slip ? 'wrong' : done || over ? 'happy' : 'calm'} size={beside ? 72 : 86} still={still} />
      <View style={{ flex: 1, minHeight: 132, justifyContent: 'center', borderRadius: 22, borderWidth: shape.edge || 2, borderColor: colours.ink, backgroundColor: colours.card, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Fresh still={still} of={`${says} ${lesson.astray}`}><Words live maxScale={tall < 640 ? 1.35 : 1.6} style={{ fontSize: 18, lineHeight: 24 }}>{says}</Words></Fresh>
        {over && !again && <View style={{ flexDirection: 'row', marginTop: 2, marginLeft: -4 }}>{[0, 1, 2].map((i) => <Life key={i} path={theme.life} full size={28} colour={colours.life} edge={colours.ink} />)}</View>}
      </View>
    </View>
  );
  const buttons = (
    <Panel off={beside} style={{ minHeight: 94, justifyContent: 'center' }}>
      {over ? <Button big label={again ? 'Back to the game' : 'Play level 1'} onPress={leave} />
        : hint ? <Button big label={hintButton(theme, hint)} onPress={() => { if (ready) move({ ...now.current, session: takeHint(now.current.session, hint) }); }} />
        : alone ? <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Signs beside={beside} tell={() => setRemind(true)} /><Button big icon="hint" label="Hint" off={done} onPress={() => { const l = forgive(now.current); move(l); setHint(findHint(l.session, true)); }} style={{ flex: 1 }} /></View>
        : <Learnt upTo={at} beside={beside} still={still} />}
    </Panel>
  );
  const top = <Dots at={over ? of : at} of={of} close={over ? undefined : again ? 'Close' : 'Skip'} leave={leave} />;
  return (
    <Screen wide={beside} colour={colours.table}>
      {beside ? (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 }}>{board}<View style={{ flex: 1, maxWidth: 440, gap: 18 }}>{top}{teacher}{buttons}</View></View>
      ) : (
        <>{top}<View style={{ flex: 0.5, minHeight: 6 }} />{teacher}<View style={{ flex: 0.6, minHeight: 14 }} />{board}<View style={{ flex: 1, minHeight: 34 }} />{buttons}</>
      )}
      {done && !over && hurry && <Pressable accessible={false} onPress={onward} style={{ position: 'absolute', inset: 0 }} />}
    </Screen>
  );
}

/** One dot a step, filled when it is done. */
function Dots({ at, of, close, leave }: { at: number; of: number; close?: string; leave(): void }) {
  const { colours } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingTop: 10 }}>
      <Words kind="heading" colour={colours.onTable}>How to play</Words>
      <View accessible accessibilityLabel={`Step ${Math.min(at + 1, of)} of ${of}`} style={{ flexDirection: 'row', gap: 7 }}>
        {Array.from({ length: of }, (_, i) => <View key={i} style={{ width: i === at ? 24 : 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colours.onTable, backgroundColor: i < at ? colours.action : i === at ? colours.onTable : 'transparent' }} />)}
      </View>
      {close && <Pressable accessibilityRole="button" onPress={leave} style={({ pressed }) => ({ position: 'absolute', right: -6, top: 4, minWidth: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Words colour={colours.onTable} maxScale={1.3} style={{ textDecorationLine: 'underline' }}>{close}</Words></Pressable>}
    </View>
  );
}

/** The rules in the order they are learnt, each with the step after which it is known. */
const KNOWN: readonly (readonly [rule: number, after: number])[] = [[1, 2], [0, 3], [2, 4]];

/** The rules of the map key, gathered on one strip as they are learnt, so the key is an old friend on the first real board. */
function Learnt({ upTo, beside, still }: { upTo: number; beside: boolean; still: boolean }) {
  const { colours, words, shape } = useTheme();
  const known = KNOWN.filter(([, after]) => upTo >= after);
  return (
    <View style={{ minHeight: 94, flexDirection: 'row', alignItems: 'stretch', borderRadius: 20, borderWidth: shape.edge || 2, borderColor: known.length ? colours.ink : colours.line, backgroundColor: known.length || beside ? colours.key : 'transparent' }}>
      {!known.length && <Words kind="small" colour={colours.quiet} style={{ flex: 1, alignSelf: 'center', textAlign: 'center', padding: 10 }}>{'Three rules to learn.\nThey gather here.'}</Words>}
      {known.map(([rule, after]) => (
        <Animated.View key={rule} entering={!still && upTo === after ? ZoomIn.duration(motion.card) : undefined} accessible accessibilityLabel={words.needs.rules[rule]} style={{ width: '33.3%', alignItems: 'center', gap: 4, paddingHorizontal: 5, paddingVertical: 10 }}>
          <Sign rule={rule} ink={colours.ink} size={24} /><Words kind="small" maxScale={1.4} style={{ textAlign: 'center', lineHeight: 18 }}>{words.needs.rules[rule]}</Words>
        </Animated.View>
      ))}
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
    <Pressable accessibilityRole="button" accessibilityLabel={`The rules. ${words.needs.title} ${words.needs.rules.join(', ')}`} onPress={tell} style={{ flexDirection: 'row', gap: 12, height: 56, paddingHorizontal: 14, alignItems: 'center', borderRadius: 16, borderWidth: shape.edge || 2, borderColor: colours.ink, backgroundColor: beside ? colours.card : colours.key }}>
      {[0, 1, 2].map((rule) => <Sign key={rule} rule={rule} ink={colours.ink} size={24} />)}
    </Pressable>
  );
}
