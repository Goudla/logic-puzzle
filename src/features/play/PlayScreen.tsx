import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { type Hint, type Rule, type Session, blockedNow, clashes, findHint, justTidied } from '../../engine/session';
import { feel, warmUp } from '../../lib/feedback';
import { say } from '../../lib/say';
import { type Theme, useTheme } from '../../theme';
import { Button, Panel, Popup, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useProgress } from '../progress';
import { SettingRows } from '../settings/SettingRows';
import { Bar, Says } from './Above';
import { Helpers } from './Below';
import { Board, type Pointer } from './Board';
import { Finish } from './Finish';
import { clock } from './clock';
import { Key, type News } from './Key';
import { heights, largestBoard, layout, readingRoom } from './fit';
import { type Helper, newHelper } from './helpers';
import { hintButton, hintWords } from './hint-words';
import { colOf, rowOf } from '../../engine/board';
import { type Slot, keyOf, usePlay } from './store';

export function PlayScreen({ slot }: { slot: Slot }) {
  const theme = useTheme();
  const { colours, words } = theme;
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tall = screen.height - insets.top - insets.bottom;
  const edge = theme.shape.panel ? 26 : 0;
  const reading = readingRoom(screen.fontScale);
  const { board: width, tray, beside } = layout(screen.width - insets.left - insets.right, tall, { margin: theme.board.framed ? 4 : 7, below: edge + reading });
  const { session: kept, slot: keptSlot, hint, seconds, open, tick, tap, place, note, undo, ruleOut, placeOne, askHint, takeHint, closeHint, goOn, restart } = usePlay();
  const { settings, seenRules, rulesSeen, met, meet } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const [panel, setPanel] = useState(false);
  const [clearing, setClearing] = useState(false);
  const closePanel = () => { setPanel(false); setClearing(false); };
  const slotKey = slot.kind === 'level' ? slot.n : slot.date;
  // Until the new board is here, the last one is still in the store. It must not show.
  const session = keptSlot && keyOf(keptSlot) === keyOf(slot) ? kept : null;
  const level = slot.kind === 'level' ? slot.n : Infinity;
  const won = session?.status === 'won';

  // The size is settled when a board opens, so turning the phone never swaps the board.
  useEffect(() => { void open(slot, largestBoard(width, screen.fontScale)); }, [slotKey]);

  useEffect(() => {
    const timer = setInterval(() => { if (AppState.currentState === 'active' && !panel) tick(); }, 1000);
    return () => clearInterval(timer);
  }, [tick, panel]);

  useEffect(() => {
    if (!session?.turn) return;
    const { kind } = session.event;
    if (kind !== 'start' && kind !== 'redo' && kind !== 'goOn' && kind !== 'restart') feel(kind, theme.sounds, settings);
  }, [session?.turn]);

  useEffect(() => { if (settings.sound) warmUp(theme.sounds); }, [settings.sound, theme.sounds]);
  const pass = useCallback(() => feel('pass', theme.sounds, settings), [theme.sounds, settings]);

  // On Android a swipe in from the side goes back, and a finger crossing out a row can start there. The first one just after a touch is let go.
  const [touched, forgiven] = [useRef(0), useRef(0)];
  const touch = useCallback(() => { touched.current = Date.now(); }, []);
  useEffect(() => BackHandler.addEventListener('hardwareBackPress', () => {
    const now = Date.now();
    if (now - touched.current > 700 || now - forgiven.current < 3000) return false;
    forgiven.current = now;
    return true;
  }).remove, []);

  const admired = useAfter(won, still ? 600 : motion.admire);
  const [hurried, setHurried] = useState(false);
  useEffect(() => { if (!won) setHurried(false); }, [won]);
  const finished = admired || hurried;
  // Once the finish screen has faded in, nothing is left under it to tab to or read out.
  const covered = useAfter(won && finished, still ? 0 : motion.finish);
  const news = useNews(session, words);
  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${useProgress.getState().level}`) : router.dismissTo('/')), [slot]);
  const ready = useAfter(!!hint, motion.guard);
  if (!session) return <Screen colour={colours.table}>{null}</Screen>;

  const { board, status } = session;
  const coached = slot.kind === 'level' && slot.n === 1 && !seenRules && status === 'playing';
  // The aim comes before the first reason.
  const starting = coached && !session.past.length;
  const lesson = coached || status !== 'playing' || hint ? undefined : newHelper(level, met);
  const shown = coached ? findHint(session, true) : hint;
  const wrong = session.event.kind === 'wrong';
  const back = () => router.dismissTo('/');
  const use = (helper: Helper) => {
    if (helper !== 'undo') meet(helper);
    ({ undo, ruleOut, placeOne, hint: askHint })[helper]();
    const { session: after, hint: found } = usePlay.getState();
    if (after) say(helper !== 'hint' ? whatChanged(after, words) : found ? places(after, squaresOf(found)) : '');
  };

  // What a tall phone has left over goes between the parts first, then above and below them all, never between the board and the helpers.
  const spare = beside ? 0 : Math.max(0, tall - width - tray * 2 - edge - reading - Object.values(heights).reduce<number>((a, b) => a + b, 0));
  const gap = Math.min(16, spare / 6);
  const room = heights.key + reading + spare * 0.4;
  const larger = Math.min(reading, 14);
  const helpers = heights.helpers + Math.min(16, spare * 0.15);
  const above = (
    <View style={{ zIndex: 1, marginTop: beside ? 0 : reading - larger, width: beside ? undefined : Math.max(width + tray * 2, Math.min(screen.width - insets.left - insets.right - 14, 380)), alignSelf: beside ? undefined : 'center' }}>
      <Key session={session} news={coached && wrong ? null : news} broken={wrong ? clashes(session).flatMap((c) => c.by.map(lineOf)) : undefined} undo={() => use('undo')} room={larger} />
      {status === 'outOfLives' ? <Says room={room} title={words.outOfLives.title}>{words.outOfLives.body}</Says>
        : coached && shown ? <Says room={room}>{wrong ? `${words.wrong}. Undo gives the ${words.life} back.` : starting ? `Every ${words.piece.one} needs its own row, its own column and its own ${words.region.one}. No two may touch, not even at a corner.` : hintWords(theme, shown)}</Says>
        : hint ? <Says room={room} close={closeHint}>{hintWords(theme, hint)}</Says>
        : lesson ? <Says room={room} close={() => meet(lesson.id)}>{lesson.lesson}</Says> : null}
    </View>
  );
  const middle = (
    <View style={{ alignSelf: 'center' }}>
      <View style={{ padding: tray, borderRadius: theme.board.corner, backgroundColor: theme.board.framed ? colours.tray : 'transparent' }}>
        <Board board={board} cells={session.cells} width={width} event={session.event} pointer={shown && status === 'playing' ? pointerOf(shown, session, !coached) : null}
          upset={wrong ? clashes(session).map((c) => c.with) : undefined}
          patterns={settings.patterns} still={still} won={won} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={pass} onTouch={touch} />
      </View>
    </View>
  );
  const below = (
    <Panel off={beside} style={{ height: helpers, justifyContent: 'center' }}>
      {won ? null
        : status === 'outOfLives' ? <View style={{ flexDirection: 'row', gap: 10 }}>{/* Not where Undo was a moment ago. */}<Button label="Keep going" onPress={goOn} style={{ flex: 1.2 }} /><Button quiet label="Start again" onPress={restart} style={{ flex: 1 }} /></View>
        : coached && shown ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Words kind="number" maxScale={1.3} colour={beside ? colours.onTable : undefined} style={{ flex: 1 }}>{wrong ? 'Take it back and look again.' : starting ? 'Tap the dashed squares.' : whatToDo(shown, words)}</Words>
            <Button quiet label={wrong ? 'Undo' : 'Skip'} onPress={wrong ? undo : rulesSeen} style={{ minWidth: 92 }} />
          </View>
        )
        : hint ? <Button big label={hintButton(theme, hint)} onPress={() => { if (!ready) return; takeHint(); const after = usePlay.getState().session; if (after) say(whatChanged(after, words)); }} />
        : <Helpers height={helpers} level={level} canUndo={!!session.past.length} fresh={wrong ? 'undo' : lesson?.id} use={use} />}
      {!beside && spare > 60 && status === 'playing' && !coached && !hint && <Words kind="small" style={{ position: 'absolute', left: 0, right: 0, top: helpers + 14, textAlign: 'center' }}>{wrong ? `Tap Undo to get your ${words.life} back.` : `Tap to cross out. Double tap for a ${words.piece.one}.`}</Words>}
    </Panel>
  );
  const bar = <Bar lives={session.lives} hard={isHard(board.level)} back={back} settings={() => setPanel(true)} facts={slot.kind === 'level' ? [['Level', slot.n], ['Score', session.score]] : [['Daily', clock(seconds)], ['Score', session.score]]} />;

  return (
    <Screen wide={beside} colour={colours.table}>
      {covered ? null : beside ? (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          {middle}
          <View style={{ flex: 1, maxWidth: 420, gap: 18 }}>{bar}{above}{below}</View>
        </View>
      ) : (
        <>{bar}<View style={{ flex: theme.shape.panel ? 0.3 : 0.45, minHeight: 5 }} />{above}<View style={{ height: Math.max(9, gap * 0.6) }} />{middle}{theme.shape.panel ? <View style={{ flex: 0.3, minHeight: 26 }} /> : <View style={{ height: 14 }} />}{below}<View style={{ flex: theme.shape.panel ? 0.2 : 1 }} /></>
      )}
      {won && !finished && <Pressable accessibilityRole="button" accessibilityLabel="Go on" onPress={() => setHurried(true)} style={{ position: 'absolute', inset: 0, zIndex: 2 }} />}
      {won && finished && <Finish session={session} seconds={seconds} slot={slot} still={still} next={next} home={back} />}
      {panel && (
        <Popup title="Settings" close={closePanel}>
          <SettingRows leave={closePanel} />
          {clearing && <Words live>This clears the whole board.</Words>}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {clearing
              ? <Button quiet label="Yes, clear it" onPress={() => { restart(); closePanel(); }} style={{ flex: 1 }} />
              : <Button quiet label="Start again" onPress={() => setClearing(true)} style={{ flex: 1 }} />}
            <Button label="Keep playing" onPress={closePanel} style={{ flex: 1.15 }} />
          </View>
        </Popup>
      )}
    </Screen>
  );
}

function pointerOf(hint: Hint, session: Session, preview: boolean): Pointer {
  if (hint.kind === 'fix') return { lit: hint.cells, look: hint.cells, out: [], gone: [], fix: hint.cells, preview };
  const { units, because, ruleOut, place } = hint.step;
  const lit = [...units.flatMap((u) => u.cells), ...because, ...ruleOut, ...(place === undefined ? [] : [place])];
  const gone = blockedNow(session).filter((c) => lit.includes(c) && !ruleOut.includes(c));
  return { lit, look: because, out: ruleOut, gone, place, fix: [], preview };
}

const whatToDo = (hint: Hint, { piece }: Theme['words']) =>
  hint.kind === 'fix' ? 'Tap it again to clear it.' : hint.step.place === undefined ? 'Tap each dashed square.' : `Double tap to place the ${piece.one}.`;

/** False until `ms` after `on` turned true. */
function useAfter(on: boolean, ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on) return setDone(false);
    const timer = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return done;
}

/** A few words in the key for what just happened. They go by themselves. */
function useNews(session: Session | null, words: Theme['words']): News | null {
  const [news, setNews] = useState<News | null>(null);
  useEffect(() => {
    if (!session?.turn) return setNews(null);
    const { event, run } = session;
    const found: News | null = event.kind === 'wrong' ? whyNot(session, words)
      : event.kind === 'right' && run > 1 ? { title: run % 2 ? `${words.praise[Math.min(words.praise.length, (run - 1) / 2) - 1]}!` : `${run} right`, more: run % 2 ? `${run} right in a row` : 'in a row' }
      : justTidied(session) ? { title: 'Neat!', more: 'All crossed out' } : null;
    setNews(found);
    if (found) say(event.kind === 'wrong' ? `${found.title} ${brokenRules(session, words)} Lives left: ${session.lives}` : `${found.title} ${found.more}`);
    else if (event.kind === 'right') say(`${words.piece.One} placed`);
    if (!found) return;
    const timer = setTimeout(() => setNews(null), event.kind === 'wrong' ? motion.notice : motion.cheer);
    return () => clearTimeout(timer);
  }, [session?.turn]);
  return news;
}

const places = ({ board: { size } }: Session, cells: readonly number[]) => cells.map((c) => `row ${rowOf(size, c) + 1}, column ${colOf(size, c) + 1}`).join('. ');

/** The squares a hint is about to change. */
const squaresOf = (hint: Hint) => (hint.kind === 'fix' ? hint.cells : hint.step.place === undefined ? hint.step.ruleOut : [hint.step.place]);

/** What a helper did, for someone who can't see the board. */
function whatChanged(session: Session, { piece }: Theme['words']): string {
  const { event } = session;
  const where = 'cells' in event ? places(session, event.cells) : '';
  return event.kind === 'undo' ? 'Taken back' : event.kind === 'clear' ? `Cleared ${where}` : event.kind === 'note' ? `Crossed out ${where}` : where && `${piece.One} on ${where}`;
}

/** Which line of the key a rule stands on. */
const lineOf = (rule: Rule) => (rule === 'touch' ? 2 : rule === 'region' ? 1 : 0);

/** Names the rule when the board shows which one it was. Otherwise it only says no, so it gives nothing away. */
function whyNot(session: Session, { region }: Theme['words']): News {
  const [first] = clashes(session);
  const title = !first ? 'Not here' : first.by[0] === 'touch' ? 'Too close!' : `${first.by[0] === 'region' ? region.One : first.by[0] === 'row' ? 'Row' : 'Column'} taken!`;
  return { title, more: 'Tap Undo', sad: true };
}

/** The same for someone who can't see which rules light up. */
function brokenRules(session: Session, { piece, region, wrong }: Theme['words']): string {
  const rules = [...new Set(clashes(session).flatMap((c) => c.by))];
  return rules.map((rule) => (rule === 'touch' ? 'Not even corners can touch.' : `This ${rule === 'region' ? region.one : rule} already has a ${piece.one}.`)).join(' ') || `${wrong}.`;
}
