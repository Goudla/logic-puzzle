import { router, useIsFocused } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { BONUS, type Hint, type Session, clashes, isHalfway, isParty, kept as livesKept, rippleOf, settles, takesBack, tidied, untouched } from '../../engine/session';
import { feel, utter, warmUp } from '../../lib/feedback';
import { askForMusic } from '../../lib/music';
import { say, useReader } from '../../lib/say';
import { type Words as Themed, lookForHelp, lookUp, onTurn, useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Button, Panel, Popup, Screen, Words } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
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
import { type Helper, UNDO_FROM, newHelper } from './helpers';
import { hintButton, hintWords } from './hint-words';
import { pointerOf } from './pointing';
import { SEEN_RUN, brokenRules, lineOf, places, whyNot } from './why';
import { useForgivingBack } from './use-back';
import { Stories } from './Stories';
import { Builds, Comes, Glows, JOINS, useBuild } from './Building';
import { Flames, Warmth } from './Warmth';
import { clockOf, useBonus, usePlaces, useStories } from './use-stories';
import { type Slot, isNext, keyOf, usePlay } from './store';

/** From this size of text on, the rules in the key are smaller than what the player has asked for. */
const LARGE = 1.1;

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
  const { session: kept, slot: keptSlot, hint, seconds, open, tick, tap, place, note, undo, ruleOut, placeOne, askHint, takeHint, closeHint, goOn, restart, gains } = usePlay();
  const { settings, met, meet, level: reached } = useProgress();
  const { contest } = usePlayers(me);
  // The clock stops and the board falls quiet while another screen covers this one.
  const front = useIsFocused();
  const still = useLessMotion() || settings.lessMovement;
  const [panel, setPanel] = useState(false);
  const [clearing, setClearing] = useState(false);
  const closePanel = () => { setPanel(false); setClearing(false); };
  const slotKey = slot.kind === 'level' ? slot.n : slot.date;
  // Until the new board is here, the last one is still in the store. It must not show.
  const session = keptSlot && keyOf(keptSlot) === keyOf(slot) ? kept : null;
  const level = slot.kind === 'level' ? slot.n : Infinity;
  const won = session?.status === 'won';

  // The size is settled when a board opens, so turning the phone never swaps the board.
  useLayoutEffect(() => { askForMusic(); void open(slot, largestBoard(width, screen.fontScale)); }, [slotKey]);

  useEffect(() => {
    const timer = setInterval(() => { if (AppState.currentState === 'active' && !panel && front) tick(); }, 1000);
    return () => clearInterval(timer);
  }, [tick, panel, front]);

  useEffect(() => {
    if (!session?.turn) return;
    const { kind } = session.event;
    if (kind !== 'start' && kind !== 'goOn' && kind !== 'restart') feel(kind === 'won' ? 'right' : kind, theme.sounds, settings);
    if (kind === 'right' || kind === 'won') utter('land', theme.voice, settings);
    if (kind === 'wrong' || kind === 'outOfLives') utter('wrong', theme.voice, settings);
  }, [session?.turn]);

  useEffect(() => { if (settings.sound) warmUp([...Object.values(theme.sounds), ...theme.tune]); }, [settings.sound, theme.sounds, theme.tune]);
  useEffect(() => { if (settings.voice) warmUp(Object.values(theme.voice).flat()); }, [settings.voice, theme.voice]);
  const spots = usePlaces();
  const { stories, waiting, breaking, uncounted, end } = useStories(session, { still, sound: settings.sound, vibration: settings.vibration });
  const telling = useRef(false);
  useEffect(() => { telling.current = stories.length > 0; }, [stories]);
  // Now and then one of them hums as it looks around. Seldom, because a board is for thinking.
  useEffect(() => {
    if (!front || won || !settings.voice) return;
    let quietUntil = Date.now() + motion.quiet;
    return onTurn(() => {
      // Not while a success is being told.
      if (Date.now() < quietUntil || telling.current) return;
      quietUntil = Date.now() + motion.quiet * (1 + Math.random());
      utter('look', theme.voice, settings);
    });
  }, [front, won, settings, theme.voice]);
  // Half-way, once their newest friend is home, all of them look up. It can only happen once on a board.
  const half = !!session && isHalfway(session);
  useEffect(() => {
    if (!half || still) return;
    const timer = setTimeout(lookUp, motion.half);
    return () => clearTimeout(timer);
  }, [half, still]);
  // After a long quiet one of them looks over to where the hint is. Once a board, and not for someone who knows the way there.
  const pointedOut = useRef<unknown>(null);
  const [shape, helped] = [session?.board, session?.helps.hint];
  useEffect(() => {
    if (!front || won || still || helped || hint || !shape || pointedOut.current === shape) return;
    const timer = setTimeout(() => { pointedOut.current = shape; lookForHelp(); }, motion.stuck);
    return () => clearTimeout(timer);
  }, [front, won, still, helped, hint, shape, session?.turn]);
  const pass = useCallback(() => feel('pass', theme.sounds, settings), [theme.sounds, settings]);

  const forgive = useForgivingBack();
  // The bar comes with the first frame. The board has a lot to draw, so it follows in the next one.
  const put = useAfter(!!session, 0);
  const { now, hurry } = useBuild(session?.board, !!session && untouched(session), still, !!session?.turn || !!hint, put);
  const touch = useCallback(() => { forgive(); hurry(); }, [forgive, hurry]);
  const reader = useReader();

  // What a tall phone has left over goes between the parts first, then above and below them all, never between the board and the helpers.
  const spare = beside ? 0 : Math.max(0, tall - width - tray * 2 - edge - reading - Object.values(heights).reduce<number>((a, b) => a + b, 0));
  /** Room for a line of words under the helpers. */
  const lined = !beside && spare > 60;

  const { counted } = clockOf(still);
  const admired = useAfter(won, counted + (still ? motion.story.praise + 600 : motion.admire));
  // What belongs to playing stays until the last piece is home and counted. The full board has a short breath, and only then it is won.
  const home = useAfter(won, counted + motion.story.praise);
  // In a contest the lives are counted one by one on the next screen, for the contest.
  const together = !!gains.contest;
  const paid = useBonus(session, still, together);
  // The taps that placed the last piece don't hurry its own celebration away.
  const seen = useAfter(won, motion.guard);
  // Made ready a piece or two before they are needed, and there till they are cold. A cool board has nothing to draw.
  const [warms, burns] = [useLit((session?.run ?? 0) >= 2), useLit((session?.run ?? 0) >= 5)];
  const [hurried, setHurried] = useState(false);
  useEffect(() => { if (!won) setHurried(false); }, [won]);
  const finished = admired || hurried;
  const rejoices = won && (home || finished);
  useEffect(() => { if (!rejoices || !session?.turn) return; feel('won', theme.sounds, settings); utter('won', theme.voice, settings); }, [rejoices]);
  // Once the finish screen has faded in, nothing is left under it to tab to or read out.
  const covered = useAfter(won && finished, still ? 0 : motion.finish);
  // It comes with a level on the path, and from then on it is on every board.
  const undoIsHere = Math.max(reached, slot.kind === 'level' ? slot.n : 0) >= UNDO_FROM;
  const takes = session && undoIsHere ? takesBack(session) : 'nothing';
  const slip = session?.event.kind === 'wrong' && takes === 'mistake';
  const explained = useAfter(slip, motion.notice);
  const told = useNews(session, words, w, takes === 'mistake', !lined, still);
  // Undo was pressed and had nothing to do. It says why.
  const [idle, setIdle] = useState<News | null>(null);
  useEffect(() => { setIdle(null); }, [session?.turn]);
  useEffect(() => { if (!idle) return; const timer = setTimeout(() => setIdle(null), motion.cheer); return () => clearTimeout(timer); }, [idle]);
  const news = idle ?? told;
  const [rules, setRules] = useState(false);
  const [closed, setClosed] = useState(false);
  useEffect(() => { setRules(false); setClosed(false); }, [session?.turn]);
  // While the lives pay, the helpers rest where they are, so the screen has no hole in it.
  const resting = useAnimatedStyle(() => ({ opacity: withTiming(won ? 0.35 : 1, { duration: motion.card }) }), [won]);
  const fromUndo = useCallback(() => spots.find('undo'), [spots]);
  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${useProgress.getState().level}`) : router.dismissTo('/daily')), [slot]);
  const ready = useAfter(!!hint, motion.guard);
  // Worked out once for each act, so that the board isn't drawn again while only the clock or the key moves on.
  const { pointer, upset, clash, ripple, glad } = useMemo(() => {
    if (!session) return { pointer: null };
    // Pieces with every square round them crossed out are glad, and so are the ones round a region that was the last of its neighbours.
    const [done, round] = [tidied(session)?.pieces, settles(session)];
    return {
    pointer: hint && session.status === 'playing' ? pointerOf(hint, session) : null,
    upset: session.event.kind === 'wrong' ? clashes(session).map((c) => c.with) : undefined,
    clash: session.event.kind === 'wrong' ? clashes(session) : undefined,
    glad: done ?? round ?? undefined,
    ripple: rippleOf(session, done ?? (round && 'cells' in session.event ? session.event.cells : [])),
  }; }, [session, hint]);
  const gap = Math.min(16, spare / 6);
  const larger = Math.min(reading, 14);
  const helpers = heights.helpers + Math.min(16, spare * 0.15);
  /** Where everything stands. Also before the board is there, so that the shore is in its place from the first frame. */
  const laid = (bar: ReactNode, above: ReactNode, middle: ReactNode, below: ReactNode) => (beside ? (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      {middle}
      <View style={{ flex: 1, maxWidth: 420, gap: 18 }}>{bar}{above}{below}</View>
    </View>
  ) : (
    <>{bar}<View style={{ flex: theme.shape.panel ? 0.3 : 0.45, minHeight: 5 }} />{above}<View style={{ height: Math.max(9, gap * 0.6) }} />{middle}{theme.shape.panel ? <View style={{ flex: 0.3, minHeight: 26 }} /> : <View style={{ height: 14 }} />}{below}<View style={{ flex: theme.shape.panel ? 0.2 : 1 }} /></>
  ));
  const waits = (bar: ReactNode) => laid(bar, <View style={{ height: heights.key + reading }} />, <View style={{ height: width + tray * 2, width: beside ? width + tray * 2 : undefined }} />, <Panel off={beside} style={{ height: helpers }}>{null}</Panel>);
  if (!session) return <Screen wide={beside} colour={colours.table}>{waits(<View style={{ height: heights.bar }} />)}</Screen>;

  const { board, status } = session;
  // In a contest another go costs something, and it says so before the button is pressed.
  const price = isNext(slot) && contest && isOn(contest, Date.now()) && contest.grown > 0 ? words.contest.price : '';
  const hard = isHard(board.level);
  // Large words leave no place for a second line on a button.
  const roomy = screen.fontScale <= 1.2;
  const wrong = session.event.kind === 'wrong';
  const broke = session.event.kind === 'wrong' && session.event.broke >= SEEN_RUN;
  // Undo is shown when it first helps: after a mistake, once its reason has been read.
  const lesson = status !== 'playing' || hint ? undefined : slip && explained && !news && !met.includes('undo') ? 'undo' : newHelper(level, met);
  const back = () => router.dismissTo('/');
  const use = (helper: Helper) => {
    if (won) return;
    if (helper !== 'undo' || slip) meet(helper);
    if (helper === 'undo' && takes !== 'crosses' && takes !== 'mistake') {
      const why = takes === 'noneLeft' ? w.playing.undosUsed : w.playing.nothingToUndo;
      setIdle({ title: w.helpers.undo, more: why });
      return say(why);
    }
    const over = session.event.kind === 'wrong' && session.event.broke >= SEEN_RUN;
    ({ undo, ruleOut, placeOne, hint: askHint })[helper]();
    const { session: after, hint: found } = usePlay.getState();
    if (after?.event.kind === 'undo' && after.event.life) return say([`${w.board.back}.`, w.playing.livesLeft(after.lives), over && w.playing.runOver].filter(Boolean).join(' '));
    if (after) say(helper !== 'hint' ? whatChanged(after, words, w) : found ? places(after, squaresOf(found), w) : '');
  };

  const room = heights.key + reading + spare * 0.4;
  const above = (
    <Comes at={motion.build.key} style={{ zIndex: 1, marginTop: beside ? 0 : reading - larger, width: beside ? undefined : Math.max(width + tray * 2, Math.min(screen.width - insets.left - insets.right - 14, 380)), alignSelf: beside ? undefined : 'center' }}>
      <Key session={session} waiting={waiting} breaking={breaking} uncounted={uncounted} places={spots} still={still} news={news} lamps={won && home} broken={wrong ? clashes(session).flatMap((c) => c.by.map(lineOf)) : undefined} undo={slip ? () => use('undo') : undefined} open={screen.fontScale > LARGE ? () => setRules(true) : undefined} room={larger} run={!lined && session.run > 1 && status !== 'outOfLives' && !wrong ? session.run : 0} />
      <Glows />
      {status === 'outOfLives' ? <Says room={room} title={words.outOfLives.title}>{price ? words.outOfLives.contest : words.outOfLives.body}</Says>
        : hint ? <Says room={room} close={closeHint}>{hintWords(hint, words, w)}</Says>
        : rules ? <Says over room={room} title={words.needs.title} close={() => setRules(false)}>{words.needs.rules.map((rule) => `• ${rule}`).join('\n')}</Says>
        // With no line under the helpers, a try that breaks no rule is explained here.
        : !lined && wrong && !clash?.length && !closed ? <Says room={room} title={w.playing.notHere} close={() => setClosed(true)}>{[w.playing.noRule, broke && w.playing.runOver].filter(Boolean).join(' ')}</Says>
        : lesson ? <Says room={room} close={() => meet(lesson)}>{lesson === 'undo' ? words.undoNew : w.helpers.lessons[lesson]}</Says> : null}
    </Comes>
  );
  const middle = (
    <View style={{ alignSelf: 'center' }}>
      <View style={{ padding: tray, borderRadius: theme.board.corner, backgroundColor: theme.board.framed ? colours.tray : 'transparent' }}>
        {warms && <Comes at={JOINS} style={{ position: 'absolute', left: tray, top: tray }}><Warmth session={session} width={width} still={still} /></Comes>}
        <View ref={spots.put('board')} collapsable={false}><Board board={board} cells={session.cells} width={width} event={session.event} pointer={pointer}
          upset={upset} clash={clash} ripple={ripple} glad={glad} party={isParty(session)}
          patterns={settings.patterns} still={still} rising={now !== 'no'} tells won={rejoices} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={pass} onTouch={touch} /></View>
        {!still && burns && <Comes at={JOINS} style={{ position: 'absolute', left: tray, top: tray, pointerEvents: 'none' }}><Flames session={session} width={width} /></Comes>}
        {/* Up from the foot of the board for a moment, and never in a finger's way: the start of a hard one, and a long run. */}
        {!still && ((hard && !session.turn && untouched(session)) || isParty(session)) && <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 0, width: width + tray * 2, height: width * 1.05 }}><Embers brisk key={session.turn} count={16} width={width + tray * 2} height={width * 1.05} /></View>}
      </View>
    </View>
  );
  // One line of help, and what matters most now comes first. The new card says the same as Undo's line, so then it is left out.
  const hintBelow = wrong && (slip || broke || !clash?.length) ? [!clash?.length ? w.playing.noRule : slip && lesson !== 'undo' && words.undoIt, broke && w.playing.runOver].filter(Boolean).join('\n')
    : session.lives === 1 ? words.lastLife.body
    : session.run > 1 && status !== 'outOfLives' ? w.playing.runOf(session.run)
    : reader ? words.howSpoken : words.how;
  const tidy = won && (home || !!('helped' in session.event && session.event.helped));
  const below = (
    <Panel off={beside} style={{ height: helpers, justifyContent: 'center' }}>
      {status === 'outOfLives' ? <View style={{ flexDirection: 'row', gap: 10 }}>{/* Not where Undo was a moment ago. */}<Button label={w.playing.keepGoing} about={roomy ? w.playing.sameBoard : undefined} onPress={goOn} style={[{ flex: 1.2 }, !roomy && { paddingVertical: 2 }]} /><Button quiet label={w.playing.startAgain} about={roomy ? w.playing.emptyBoard : undefined} onPress={restart} style={[{ flex: 1 }, !roomy && { paddingVertical: 2 }]} /></View>
        : hint ? <Button big label={hintButton(hint, words, w)} onPress={() => { if (!ready) return; takeHint(); const after = usePlay.getState().session; if (after) say(whatChanged(after, words, w)); }} />
        // Once the board is done they are only a picture, till they fade.
        : <Animated.View key={won ? 'done' : 'on'} ref={asleep(won)} aria-hidden={won} pointerEvents={won ? 'none' : 'auto'} style={resting}><Comes at={motion.build.helpers}><Helpers mark={spots.put('undo')} height={helpers} level={level} undos={undoIsHere ? session.undos : null} canUndo={takes === 'crosses' || takes === 'mistake'} fresh={slip ? 'undo' : lesson} use={use} /></Comes></Animated.View>}
      {lined && (status === 'playing' || won) && !tidy && !hint && <Comes at={motion.build.helpers} style={{ position: 'absolute', left: 0, right: 0, top: helpers + 14 }}><Words kind="small" style={{ textAlign: 'center' }}>{hintBelow}</Words></Comes>}
    </Panel>
  );
  const returning = !still && session.event.kind === 'undo' && !!session.event.life;
  const bar = <Comes first at={motion.build.bar} style={{ zIndex: returning ? 2 : 0 }}><Bar lives={session.lives} worth={livesKept(session)} hard={hard} back={back} settings={() => setPanel(true)} from={returning ? fromUndo : null} still={still} score={session.score} paid={paid} together={together} fact={slot.kind === 'level' ? [w.playing.level, slot.n] : [w.playing.daily, clock(seconds)]} /></Comes>;

  return (
    <Builds value={now}>
    <Screen wide={beside} colour={colours.table} over={<>
      {won && finished && <Finish shown={session.score - (paid < livesKept(session) ? (livesKept(session) - paid) * BONUS : 0)} session={session} seconds={seconds} slot={slot} still={still} next={next} home={back} />}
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
    </>}>
      {covered ? null : put ? laid(bar, above, middle, below) : waits(bar)}
      {!finished && <Stories stories={stories} hidden={wrong} board={board} places={spots} still={still} />}
      {won && !finished && <Pressable accessibilityRole="button" accessibilityLabel={w.playing.goOn} onPress={() => { if (seen) { end(); setHurried(true); } }} style={{ position: 'absolute', inset: 0, zIndex: 2 }} />}
    </Screen>
    </Builds>
  );
}

/** A few words in the key for what just happened. They go by themselves. */
function useNews(session: Session | null, words: Themed, w: Sentences, canUndo: boolean, /** Nothing under the helpers says how the run stands. */ alone: boolean, still: boolean): News | null {
  const [news, setNews] = useState<{ readonly what: News; readonly long: number } | null>(null);
  const coming = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const praised = useRef(false);
  const broken = useRef(false);
  const stop = () => { clearTimeout(coming.current); praised.current = false; };
  // Its time begins when it has been drawn, so a slow phone doesn't show it for any shorter.
  useEffect(() => {
    if (!news) return;
    let gone: ReturnType<typeof setTimeout>;
    const drawn = requestAnimationFrame(() => { gone = setTimeout(() => { setNews(null); praised.current = false; }, news.long); });
    return () => { cancelAnimationFrame(drawn); clearTimeout(gone); };
  }, [news]);
  // It comes in the same beat as the points, every time, and takes the place of the one before it. So with quick fingers nothing queues up.
  const praise = (what: News, long: number) => {
    praised.current = true;
    clearTimeout(coming.current);
    coming.current = setTimeout(() => {
      setNews({ what, long });
    }, still ? 0 : motion.story.points);
  };
  useEffect(() => stop, []);
  useEffect(() => {
    if (!session) { stop(); return setNews(null); }
    const { event, run, board, turn } = session;
    const done = turn ? tidied(session) : null;
    const found: News | null = !turn ? (isHard(board.level) && untouched(session) ? { title: words.hard.title, more: words.hard.body } : null)
      : event.kind === 'wrong' ? whyNot(session, words, w, canUndo, alone)
      // The life is back, but the run isn't.
      : event.kind === 'undo' && event.life && broken.current ? { title: w.board.back, more: w.playing.runOver, plain: true }
      : event.kind === 'right' && event.helped ? null
      : isParty(session) ? { title: words.party, more: w.playing.runOf(run), grand: true }
      : event.kind === 'right' || event.kind === 'won' ? (run > 1 ? { title: words.praise[run < 8 ? run - 2 : 5 - run % 2], more: w.playing.runOf(run), hot: run >= 7 } : isHalfway(session) ? { title: w.playing.halfway } : null)
      : done ? { title: done.all ? words.tidy.all : words.tidy.one, more: done.all ? w.playing.allCrossed : w.playing.oneCrossed } : null;
    // What was taken back is said where it was asked for, too.
    if (found && event.kind !== 'undo') say(event.kind === 'wrong' ? [found.title, brokenRules(session, words), !clashes(session).length && w.playing.noRule, w.playing.livesLeft(session.lives), event.broke >= SEEN_RUN && w.playing.runOver, session.lives === 1 && `${words.lastLife.title} ${words.lastLife.body}`].filter(Boolean).join(' ') : [found.title, found.more].filter(Boolean).join(' '));
    // What a helper has placed is said where it was asked for.
    else if ((event.kind === 'right' || event.kind === 'won') && !event.helped) say(words.placed);
    const right = event.kind === 'right' || event.kind === 'won';
    broken.current = event.kind === 'wrong' && event.broke >= SEEN_RUN;
    // A cross put down right after a piece leaves its praise alone.
    if ((event.kind === 'note' || event.kind === 'clear') && praised.current && !found) return;
    // It is gone when the ember leaves, so that it never lies beside the count while that goes up.
    if (right && found) return praise(found, still ? motion.story.calm : motion.story.cheer);
    stop();
    if (!found) return setNews(null);
    setNews({ what: found, long: event.kind === 'wrong' ? motion.notice : turn ? motion.cheer : motion.cheer * 1.6 });
  }, [session?.turn]);
  return news?.what ?? null;
}

/** On at once, and off when it has had time to cool. */
function useLit(on: boolean): boolean {
  const cold = useAfter(!on, motion.warm.cool);
  const [lit, setLit] = useState(on);
  if (on && !lit) setLit(true); else if (!on && cold && lit) setLit(false);
  return on || lit;
}

/** Nothing in it can be reached by keyboard any more. A browser needs to be told that apart from hiding it. */
const asleep = (now: boolean) => (view: unknown) => { if (Platform.OS === 'web' && view) (view as HTMLElement).inert = now; };

/** The squares a hint is about to change. */
const squaresOf = (hint: Hint) => (hint.kind === 'fix' ? hint.cells : hint.step.place === undefined ? hint.step.ruleOut : [hint.step.place]);

/** What a helper did, for someone who can't see the board. */
function whatChanged(session: Session, { placedAt }: Themed, w: Sentences): string {
  const { event } = session;
  const where = 'cells' in event ? places(session, event.cells, w) : '';
  return event.kind === 'undo' ? w.board.back : event.kind === 'clear' ? w.board.cleared(where) : event.kind === 'note' ? w.board.crossedAt(where) : where && placedAt(where);
}
