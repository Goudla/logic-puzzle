import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { type Hint, type Session, clashes, isParty, tidied } from '../../engine/session';
import { feel, utter, warmUp } from '../../lib/feedback';
import { askForMusic } from '../../lib/music';
import { say, useReader } from '../../lib/say';
import { type Words as Themed, onTurn, useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Button, Panel, Popup, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useAfter } from '../../ui/use-after';
import { type Sentences, useWords } from '../../words';
import { isOn } from '../contest/contest';
import { me, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { SettingRows } from '../settings/SettingRows';
import { Bar, Says } from './Above';
import { Helpers } from './Below';
import { Board } from './Board';
import { Finish } from './Finish';
import { clock } from './clock';
import { Key, type News } from './Key';
import { heights, largestBoard, layout, readingRoom } from './fit';
import { type Helper, newHelper } from './helpers';
import { hintButton, hintWords } from './hint-words';
import { pointerOf } from './pointing';
import { brokenRules, lineOf, places, whyNot } from './why';
import { useForgivingBack } from './use-back';
import { type Slot, isNext, keyOf, usePlay } from './store';

export function PlayScreen({ slot }: { slot: Slot }) {
  const theme = useTheme();
  const { colours, words } = theme;
  const { w } = useWords();
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tall = screen.height - insets.top - insets.bottom;
  const edge = theme.shape.panel ? 26 : 0;
  const reading = readingRoom(screen.fontScale);
  const { board: width, tray, beside } = layout(screen.width - insets.left - insets.right, tall, { margin: theme.board.framed ? 4 : 7, below: edge + reading });
  const { session: kept, slot: keptSlot, hint, seconds, open, tick, tap, place, note, undo, ruleOut, placeOne, askHint, takeHint, closeHint, goOn, restart } = usePlay();
  const { settings, met, meet } = useProgress();
  const { contest } = usePlayers(me);
  // The clock stops and the board falls quiet while another screen covers this one.
  const front = useIsFocused();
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
  useEffect(() => { askForMusic(); void open(slot, largestBoard(width, screen.fontScale)); }, [slotKey]);

  useEffect(() => {
    const timer = setInterval(() => { if (AppState.currentState === 'active' && !panel && front) tick(); }, 1000);
    return () => clearInterval(timer);
  }, [tick, panel, front]);

  useEffect(() => {
    if (!session?.turn) return;
    const { kind } = session.event;
    if (kind !== 'start' && kind !== 'redo' && kind !== 'goOn' && kind !== 'restart') feel(kind, theme.sounds, settings);
    if (kind === 'right') utter('land', theme.voice, settings);
    if (kind === 'wrong' || kind === 'outOfLives') utter('wrong', theme.voice, settings);
    if (kind === 'won') utter('won', theme.voice, settings);
  }, [session?.turn]);

  useEffect(() => { if (settings.sound) warmUp(Object.values(theme.sounds)); }, [settings.sound, theme.sounds]);
  useEffect(() => { if (settings.voice) warmUp(Object.values(theme.voice).flat()); }, [settings.voice, theme.voice]);
  // Now and then one of them hums as it looks around. Seldom, because a board is for thinking.
  useEffect(() => {
    if (!front || won || !settings.voice) return;
    let quietUntil = Date.now() + motion.quiet;
    return onTurn(() => {
      if (Date.now() < quietUntil) return;
      quietUntil = Date.now() + motion.quiet * (1 + Math.random());
      utter('look', theme.voice, settings);
    });
  }, [front, won, settings, theme.voice]);
  const pass = useCallback(() => feel('pass', theme.sounds, settings), [theme.sounds, settings]);

  const touch = useForgivingBack();
  const reader = useReader();

  const admired = useAfter(won, still ? 600 : motion.admire);
  const [hurried, setHurried] = useState(false);
  useEffect(() => { if (!won) setHurried(false); }, [won]);
  const finished = admired || hurried;
  // Once the finish screen has faded in, nothing is left under it to tab to or read out.
  const covered = useAfter(won && finished, still ? 0 : motion.finish);
  const news = useNews(session, words, w);
  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${useProgress.getState().level}`) : router.dismissTo('/daily')), [slot]);
  const ready = useAfter(!!hint, motion.guard);
  if (!session) return <Screen colour={colours.table}>{null}</Screen>;

  const { board, status } = session;
  // In a contest another go costs something, and it says so before the button is pressed.
  const price = isNext(slot) && contest && isOn(contest, Date.now()) && contest.times > 1 ? w.playing.price(contest.times - 1, contest.times) : '';
  const lesson = status !== 'playing' || hint ? undefined : newHelper(level, met);
  const hard = isHard(board.level);
  // Large words leave no place for a second line on a button.
  const roomy = screen.fontScale <= 1.2;
  const wrong = session.event.kind === 'wrong';
  const back = () => router.dismissTo('/');
  const use = (helper: Helper) => {
    if (helper !== 'undo') meet(helper);
    ({ undo, ruleOut, placeOne, hint: askHint })[helper]();
    const { session: after, hint: found } = usePlay.getState();
    if (after) say(helper !== 'hint' ? whatChanged(after, words, w) : found ? places(after, squaresOf(found), w) : '');
  };

  // What a tall phone has left over goes between the parts first, then above and below them all, never between the board and the helpers.
  const spare = beside ? 0 : Math.max(0, tall - width - tray * 2 - edge - reading - Object.values(heights).reduce<number>((a, b) => a + b, 0));
  const gap = Math.min(16, spare / 6);
  const room = heights.key + reading + spare * 0.4;
  const larger = Math.min(reading, 14);
  const helpers = heights.helpers + Math.min(16, spare * 0.15);
  const above = (
    <View style={{ zIndex: 1, marginTop: beside ? 0 : reading - larger, width: beside ? undefined : Math.max(width + tray * 2, Math.min(screen.width - insets.left - insets.right - 14, 380)), alignSelf: beside ? undefined : 'center' }}>
      <Key session={session} news={news} broken={wrong ? clashes(session).flatMap((c) => c.by.map(lineOf)) : undefined} undo={() => use('undo')} room={larger} />
      {status === 'outOfLives' ? <Says room={room} title={words.outOfLives.title}>{price ? words.outOfLives.contest(contest!.times - 1, contest!.times) : words.outOfLives.body}</Says>
        : hint ? <Says room={room} close={closeHint}>{hintWords(hint, words, w)}</Says>
        : lesson ? <Says room={room} close={() => meet(lesson)}>{w.helpers.lessons[lesson]}</Says> : null}
    </View>
  );
  const middle = (
    <View style={{ alignSelf: 'center' }}>
      <View style={{ padding: tray, borderRadius: theme.board.corner, backgroundColor: theme.board.framed ? colours.tray : 'transparent' }}>
        <Board board={board} cells={session.cells} width={width} event={session.event} pointer={hint && status === 'playing' ? pointerOf(hint, session) : null}
          upset={wrong ? clashes(session).map((c) => c.with) : undefined} glad={tidied(session)?.pieces} party={isParty(session)}
          patterns={settings.patterns} still={still} won={won} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={pass} onTouch={touch} />
        {/* Up from the foot of the board for a moment, and never in a finger's way: the start of a hard one, and a long run. */}
        {!still && ((hard && !session.turn && !session.past.length) || isParty(session)) && <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 0, width: width + tray * 2, height: width * 1.05 }}><Embers brisk key={session.turn} count={16} width={width + tray * 2} height={width * 1.05} /></View>}
      </View>
    </View>
  );
  const below = (
    <Panel off={beside} style={{ height: helpers, justifyContent: 'center' }}>
      {won ? null
        : status === 'outOfLives' ? <View style={{ flexDirection: 'row', gap: 10 }}>{/* Not where Undo was a moment ago. */}<Button label={w.playing.keepGoing} about={roomy ? w.playing.sameBoard : undefined} onPress={goOn} style={[{ flex: 1.2 }, !roomy && { paddingVertical: 2 }]} /><Button quiet label={w.playing.startAgain} about={roomy ? w.playing.emptyBoard : undefined} onPress={restart} style={[{ flex: 1 }, !roomy && { paddingVertical: 2 }]} /></View>
        : hint ? <Button big label={hintButton(hint, words, w)} onPress={() => { if (!ready) return; takeHint(); const after = usePlay.getState().session; if (after) say(whatChanged(after, words, w)); }} />
        : <Helpers height={helpers} level={level} canUndo={!!session.past.length} fresh={wrong ? 'undo' : lesson} use={use} />}
      {!beside && spare > 60 && status === 'playing' && !hint && <Words kind="small" style={{ position: 'absolute', left: 0, right: 0, top: helpers + 14, textAlign: 'center' }}>{wrong ? words.undoIt : session.lives === 1 ? words.lastLife.body : reader ? words.howSpoken : words.how}</Words>}
    </Panel>
  );
  const bar = <Bar lives={session.lives} hard={hard} back={back} settings={() => setPanel(true)} facts={slot.kind === 'level' ? [[w.playing.level, slot.n], [w.playing.score, session.score]] : [[w.playing.daily, clock(seconds)], [w.playing.score, session.score]]} />;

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
      {won && !finished && <Pressable accessibilityRole="button" accessibilityLabel={w.playing.goOn} onPress={() => setHurried(true)} style={{ position: 'absolute', inset: 0, zIndex: 2 }} />}
      {won && finished && <Finish session={session} seconds={seconds} slot={slot} still={still} next={next} home={back} />}
      {panel && (
        <Popup title={w.settings} close={closePanel} foot={<>
          {clearing && <Words live>{`${w.playing.clears} ${price}`.trim()}</Words>}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {clearing
              ? <Button quiet label={w.playing.clearIt} onPress={() => { restart(); closePanel(); }} style={{ flex: 1 }} />
              : <Button quiet label={w.playing.startAgain} onPress={() => setClearing(true)} style={{ flex: 1 }} />}
            <Button label={w.playing.keepPlaying} onPress={closePanel} style={{ flex: 1.15 }} />
          </View>
        </>}>
          <SettingRows leave={closePanel} />
        </Popup>
      )}
    </Screen>
  );
}

/** A few words in the key for what just happened. They go by themselves. */
function useNews(session: Session | null, words: Themed, w: Sentences): News | null {
  const [news, setNews] = useState<News | null>(null);
  useEffect(() => {
    if (!session) return setNews(null);
    const { event, run, board, past, turn } = session;
    const done = turn ? tidied(session) : null;
    const found: News | null = !turn ? (isHard(board.level) && !past.length ? { title: words.hard.title, more: words.hard.body } : null)
      : event.kind === 'wrong' ? whyNot(session, words, w)
      : isParty(session) ? { title: words.party, more: w.playing.runOf(run), grand: true }
      : event.kind === 'right' && run > 1 ? { title: run % 2 ? words.praise[((run - 3) / 2) % words.praise.length] : w.playing.right(run), more: run % 2 ? w.playing.soFar(run) : w.playing.noMistakes }
      : done ? { title: done.all ? words.tidy.all : words.tidy.one, more: done.all ? w.playing.allCrossed : w.playing.oneCrossed } : null;
    setNews(found);
    if (found) say(event.kind === 'wrong' ? [found.title, brokenRules(session, words), w.playing.livesLeft(session.lives), session.lives === 1 && `${words.lastLife.title} ${words.lastLife.body}`].filter(Boolean).join(' ') : `${found.title} ${found.more}`);
    else if (event.kind === 'right') say(words.placed);
    if (!found) return;
    const timer = setTimeout(() => setNews(null), event.kind === 'wrong' ? motion.notice : isParty(session) || !turn ? motion.cheer * 1.6 : motion.cheer);
    return () => clearTimeout(timer);
  }, [session?.turn]);
  return news;
}

/** The squares a hint is about to change. */
const squaresOf = (hint: Hint) => (hint.kind === 'fix' ? hint.cells : hint.step.place === undefined ? hint.step.ruleOut : [hint.step.place]);

/** What a helper did, for someone who can't see the board. */
function whatChanged(session: Session, { placedAt }: Themed, w: Sentences): string {
  const { event } = session;
  const where = 'cells' in event ? places(session, event.cells, w) : '';
  return event.kind === 'undo' ? w.board.back : event.kind === 'clear' ? w.board.cleared(where) : event.kind === 'note' ? w.board.crossedAt(where) : where && placedAt(where);
}
