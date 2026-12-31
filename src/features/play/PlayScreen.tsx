import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, PixelRatio, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { type Hint, type Session, blockedNow, findHint, justTidied } from '../../engine/session';
import { feel, warmUp } from '../../lib/feedback';
import { type Theme, useTheme } from '../../theme';
import { Button, Panel, Popup, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useProgress } from '../progress';
import { SettingRows } from '../settings/SettingRows';
import { Bar, Cheer, Lives, Marks, Rules, Says } from './Above';
import { Helpers } from './Below';
import { Board, type Pointer } from './Board';
import { Finish } from './Finish';
import { clock } from './clock';
import { heights, largestBoard, layout } from './fit';
import { type Helper, newHelper } from './helpers';
import { hintButton, hintWords } from './hint-words';
import { type Slot, usePlay } from './store';

export function PlayScreen({ slot }: { slot: Slot }) {
  const theme = useTheme();
  const { colours, words } = theme;
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tall = screen.height - insets.top - insets.bottom;
  const edge = theme.shape.panel ? 26 : 0;
  const { board: width, tray, beside } = layout(screen.width - insets.left - insets.right, tall, { margin: theme.board.framed ? 4 : 5, below: edge });
  const { session, hint, seconds, placed, open, tick, tap, place, note, undo, ruleOut, placeOne, askHint, takeHint, closeHint, goOn, restart } = usePlay();
  const { settings, seenRules, rulesSeen, met, meet } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const [panel, setPanel] = useState(false);
  const slotKey = slot.kind === 'level' ? slot.n : slot.date;
  const level = slot.kind === 'level' ? slot.n : Infinity;
  const won = session?.status === 'won';

  // The size is settled when a board opens, so turning the phone never swaps the board.
  useEffect(() => { void open(slot, largestBoard(width, PixelRatio.getFontScale())); }, [slotKey]);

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

  const finished = useAfter(won, still ? 600 : motion.admire);
  // Once the finish screen has faded in, nothing is left under it to tab to or read out.
  const covered = useAfter(won && finished, still ? 0 : motion.finish);
  const cheer = useCheer(session, words);
  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${slot.n + 1}`) : router.dismissTo('/')), [slot]);
  if (!session) return <Screen>{null}</Screen>;

  const { board, status } = session;
  const coached = slot.kind === 'level' && slot.n === 1 && !seenRules && status === 'playing';
  const lesson = coached || status !== 'playing' || hint ? undefined : newHelper(level, met);
  const shown = coached ? findHint(session, true) : hint;
  const wrong = session.event.kind === 'wrong';
  const back = () => router.dismissTo('/');
  const use = (helper: Helper) => {
    if (helper !== 'undo') meet(helper);
    ({ undo, ruleOut, placeOne, hint: askHint })[helper]();
  };

  // What a tall phone has left over goes between the parts first, then above and below them all, never between the board and the helpers.
  const spare = beside ? 0 : Math.max(0, tall - width - tray * 2 - edge - Object.values(heights).reduce<number>((a, b) => a + b, 0));
  const gap = Math.min(16, spare / 6);
  const above = (
    <View>
      <Lives left={session.lives} />
      <View style={{ height: gap }} />
      <Rules />
      {status === 'outOfLives' ? <Says title={words.outOfLives.title}>{words.outOfLives.body}</Says>
        : coached && shown ? <Says>{wrong ? `${words.wrong}. Undo gives the ${words.life} back.` : hintWords(theme, shown)}</Says>
        : hint ? <Says close={closeHint}>{hintWords(theme, hint)}</Says>
        : lesson ? <Says close={() => meet(lesson.id)}>{lesson.lesson}</Says> : null}
    </View>
  );
  const middle = (
    <View style={{ alignSelf: 'center' }}>
      <Marks session={session} lift={theme.board.framed ? 0 : 5}>{cheer && !(coached && wrong) && <Cheer sad={wrong}>{cheer}</Cheer>}</Marks>
      <View style={{ padding: tray, borderRadius: theme.board.corner, backgroundColor: theme.board.framed ? colours.tray : 'transparent' }}>
        <Board board={board} cells={session.cells} width={width} event={session.event} pointer={shown && status === 'playing' ? pointerOf(shown, session) : null}
          patterns={settings.patterns} still={still} won={won} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={pass} />
      </View>
    </View>
  );
  const below = (
    <Panel off={beside} style={{ height: heights.helpers, justifyContent: 'center' }}>
      {won ? null
        : status === 'outOfLives' ? <View style={{ flexDirection: 'row', gap: 10 }}><Button quiet label="Start again" onPress={restart} style={{ flex: 1 }} /><Button label="Keep going" onPress={goOn} style={{ flex: 1.2 }} /></View>
        : coached && shown ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Words kind="number" style={{ flex: 1 }}>{wrong ? 'Take it back and look again.' : whatToDo(shown, words)}</Words>
            <Button quiet label={wrong ? 'Undo' : 'Skip'} onPress={wrong ? undo : rulesSeen} style={{ minWidth: 92 }} />
          </View>
        )
        : hint ? <Button big label={hintButton(theme, hint)} onPress={takeHint} />
        : <Helpers level={level} canUndo={!!session.past.length} fresh={wrong ? 'undo' : lesson?.id} use={use} />}
    </Panel>
  );
  const bar = <Bar hard={isHard(board.level)} back={back} settings={() => setPanel(true)} facts={slot.kind === 'level' ? [['Level', slot.n], ['Score', session.score]] : [['Daily', clock(seconds)], ['Score', session.score]]} />;

  return (
    <Screen wide={beside} colour={colours.table}>
      {covered ? null : beside ? (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          {middle}
          <View style={{ flex: 1, maxWidth: 420, gap: 18 }}>{bar}{above}{below}</View>
        </View>
      ) : (
        <>{bar}<View style={{ flex: theme.shape.panel ? 0.25 : 0.45 }} />{above}<View style={{ height: gap * 0.6 }} />{middle}{theme.shape.panel ? <View style={{ flex: 0.3, minHeight: 34 }} /> : <View style={{ height: 14 }} />}{below}<View style={{ flex: theme.shape.panel ? 0.15 : 1 }} /></>
      )}
      {won && finished && <Finish session={session} seconds={seconds} slot={slot} placed={placed} still={still} next={next} home={back} />}
      {panel && (
        <Popup title="Settings" close={() => setPanel(false)}>
          <SettingRows />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button quiet label="Start again" onPress={() => { restart(); setPanel(false); }} style={{ flex: 1 }} />
            <Button label="Play" onPress={() => setPanel(false)} style={{ flex: 1 }} />
          </View>
        </Popup>
      )}
    </Screen>
  );
}

function pointerOf(hint: Hint, session: Session): Pointer {
  if (hint.kind === 'fix') return { lit: hint.cells, look: hint.cells, out: [], gone: [] };
  const { units, because, ruleOut, place } = hint.step;
  const lit = [...units.flatMap((u) => u.cells), ...because, ...ruleOut, ...(place === undefined ? [] : [place])];
  const gone = blockedNow(session).filter((c) => lit.includes(c) && !ruleOut.includes(c));
  return { lit, look: because, out: ruleOut, gone, place };
}

const whatToDo = (hint: Hint, { piece }: Theme['words']) =>
  hint.kind === 'fix' ? 'Tap it again to clear it.' : hint.step.place === undefined ? 'Tap the marked squares, or slide across them.' : `Double tap to place the ${piece.one}.`;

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

/** A few words by the board for what just happened. They go by themselves. */
function useCheer(session: Session | null, words: Theme['words']): string | null {
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => {
    if (!session?.turn) return setSaid(null);
    const { event, run } = session;
    const text = event.kind === 'wrong' ? `${words.wrong}. Undo gives the ${words.life} back.`
      : event.kind === 'right' && run > 1 ? (run % 2 ? `${words.praise[Math.min(words.praise.length, (run - 1) / 2) - 1]}! ${run} in a row` : `${run} in a row`)
      : justTidied(session) ? 'Neatly crossed out' : null;
    setSaid(text);
    if (!text) return;
    const timer = setTimeout(() => setSaid(null), event.kind === 'wrong' ? motion.notice : motion.cheer);
    return () => clearTimeout(timer);
  }, [session?.turn]);
  return said;
}
