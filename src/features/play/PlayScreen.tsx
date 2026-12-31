import { router } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { AppState, PixelRatio, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { type Hint, LIVES, type Session, findHint, regionsLeft } from '../../engine/session';
import { feel, warmUp } from '../../lib/feedback';
import { type Theme, useTheme } from '../../theme';
import { Icon, Life } from '../../ui/Icon';
import { Button, IconButton, Popup, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { useProgress } from '../progress';
import { Board, type Pointer } from './Board';
import { RuleSigns } from './RuleSigns';
import { hintWords } from './hint-words';
import { type Slot, usePlay } from './store';
import { largestBoard, layout } from './fit';

export function PlayScreen({ slot }: { slot: Slot }) {
  const theme = useTheme();
  const { colours } = theme;
  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { board: width, tray, beside } = layout(screen.width - insets.left - insets.right, screen.height - insets.top - insets.bottom);
  const { session, hint, seconds, open, tick, tap, place, note } = usePlay();
  const settings = useProgress((p) => p.settings);
  const seenRules = useProgress((p) => p.seenRules);
  const still = useReducedMotion() || settings.lessMovement;
  const [rules, setRules] = useState(false);
  const slotKey = slot.kind === 'level' ? slot.n : slot.date;

  // The size is settled when a board opens, so turning the phone never swaps the board.
  useEffect(() => { void open(slot, largestBoard(width, PixelRatio.getFontScale())); }, [slotKey]);

  useEffect(() => {
    const timer = setInterval(() => { if (AppState.currentState === 'active') tick(); }, 1000);
    return () => clearInterval(timer);
  }, [tick]);

  useEffect(() => {
    if (!session?.turn) return;
    const { kind } = session.event;
    if (kind !== 'start' && kind !== 'redo' && kind !== 'goOn' && kind !== 'restart') feel(kind, theme.sounds, settings);
  }, [session?.turn]);

  useEffect(() => { if (settings.sound) warmUp(theme.sounds); }, [settings.sound, theme.sounds]);
  const pass = useCallback(() => feel('pass', theme.sounds, settings), [theme.sounds, settings]);

  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${slot.n + 1}`) : router.dismissTo('/')), [slot]);
  if (!session) return <Screen>{null}</Screen>;
  const { board, status } = session;
  const won = status === 'won';
  const coached = slot.kind === 'level' && slot.n === 1 && !seenRules && status === 'playing';
  const shown = coached ? findHint(session, true) : hint?.found;

  const top = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52 }}>
        <View style={{ width: 92, alignItems: 'flex-start' }}><IconButton icon="back" label="Home" onPress={() => router.dismissTo('/')} /></View>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Words kind="heading">{slot.kind === 'level' ? `Level ${slot.n}` : clock(seconds)}</Words>
          {slot.kind === 'level' && isHard(board.level) && <Words kind="small" style={{ marginTop: -4 }}>Hard one</Words>}
        </View>
        <Lives left={session.lives} />
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel={`Read the rules. Still to do: ${regionsLeft(session).map((r) => theme.regions[r].name).join(', ') || 'none'}`} onPress={() => setRules(true)}
        style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <RuleSigns size={30} />
        <Left session={session} />
      </Pressable>
    </>
  );
  const middle = (
    <View style={{ alignSelf: 'center', marginTop: 4, padding: tray, borderRadius: theme.board.corner, backgroundColor: theme.board.style === 'blobs' ? colours.tray : undefined }}>
      <Board board={board} cells={session.cells} width={width} event={session.event} pointer={shown && status === 'playing' ? pointerOf(shown, coached || hint?.stage === 'why') : null}
        patterns={settings.patterns} still={still} won={won} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} onPass={pass} />
    </View>
  );
  const panel = (
    <View style={{ flex: 1, justifyContent: 'center', paddingTop: 10, minHeight: 150 }}>
      {won ? <Won session={session} seconds={seconds} next={next} day={slot.kind === 'day'} />
        : status === 'outOfLives' ? <OutOfLives />
        : coached ? <Coach session={session} />
        : hint ? <HintCard hint={hint.found} why={hint.stage === 'why'} size={board.size} />
        : <Tools session={session} />}
    </View>
  );

  return (
    <Screen colour={won ? colours.stage : colours.page} wide={beside}>
      {beside
        ? <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 }}>{middle}<View style={{ flex: 1, maxWidth: 420, alignSelf: 'stretch', maxHeight: 640, marginVertical: 'auto' }}>{top}{panel}</View></View>
        : <>{top}{middle}{panel}</>}
      {rules && <Rules close={() => setRules(false)} />}
    </Screen>
  );
}

function pointerOf(hint: Hint, why: boolean): Pointer {
  if (hint.kind === 'fix') return { lit: hint.cells, look: why ? hint.cells : [], out: [] };
  const { idea, units, because, ruleOut } = hint.step;
  // At first only where to look. The answer comes with the reason.
  if (!why) return { lit: idea === 1 || idea === 6 ? because : idea === 5 ? units.slice(0, units.length / 2).flatMap((u) => u.cells) : units[0].cells, look: [], out: [] };
  return { lit: [...units.flatMap((u) => u.cells), ...because, ...ruleOut], look: because, out: ruleOut };
}

function Lives({ left }: { left: number }) {
  const { colours, life } = useTheme();
  return (
    <View accessible accessibilityLabel={`${left} of ${LIVES} lives left`} testID="lives" style={{ flexDirection: 'row', gap: 1, width: 92, justifyContent: 'flex-end' }}>
      {Array.from({ length: LIVES }, (_, i) => <Life key={i} path={life} full={i < left} colour={i < left ? colours.life : colours.quiet} />)}
    </View>
  );
}

/** One chip for each colour. A colour is ticked off once it has its piece. */
function Left({ session }: { session: Session }) {
  const { regions, colours } = useTheme();
  const left = regionsLeft(session);
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: session.board.size }, (_, r) => (
        <View key={r} style={{ width: 21, height: 21, borderRadius: 7, borderWidth: 1.5, borderColor: colours.ink, backgroundColor: left.includes(r) ? regions[r].fill : colours.ink, alignItems: 'center', justifyContent: 'center' }}>
          {!left.includes(r) && <Icon name="tick" size={15} colour={colours.onAction} />}
        </View>
      ))}
    </View>
  );
}

function Card({ children }: { children: ReactNode }) {
  const { colours } = useTheme();
  return <Animated.View entering={FadeInDown.duration(motion.card)} style={{ backgroundColor: colours.card, borderRadius: 24, padding: 16, gap: 12 }}>{children}</Animated.View>;
}

function Tools({ session }: { session: Session }) {
  const { words, colours } = useTheme();
  const { undo, ruleOut, placeOne, askHint } = usePlay();
  const { event, run, past } = session;
  const says = event.kind === 'wrong' ? `${words.wrong}. Undo gives the ${words.life} back.` : event.kind === 'right' && run > 1 ? `${run} in a row` : session.turn ? '' : 'Tap to cross out. Double tap to place.';
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      <Words live kind={event.kind === 'right' ? 'heading' : 'body'} colour={event.kind === 'wrong' ? colours.wrong : colours.ink} style={{ textAlign: 'center', minHeight: 28 }}>{says}</Words>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Tool icon="undo" label="Undo" onPress={undo} off={!past.length} />
        <Tool icon="ruleOut" label="Rule out" onPress={ruleOut} />
        <Tool icon="placeOne" label="Place one" onPress={placeOne} />
        <Tool icon="hint" label="Hint" onPress={askHint} main />
      </View>
    </View>
  );
}

function Tool({ icon, label, onPress, main = false, off = false }: { icon: 'undo' | 'ruleOut' | 'placeOne' | 'hint'; label: string; onPress(): void; main?: boolean; off?: boolean }) {
  const { colours } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }} disabled={off} onPress={onPress}
      style={({ pressed }) => ({ width: 80, alignItems: 'center', gap: 4, opacity: off ? 0.4 : 1, transform: [{ scale: pressed ? 0.93 : 1 }] })}>
      <View style={{ width: 62, height: 58, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: main ? colours.action : colours.card }}><Icon name={icon} size={30} colour={main ? colours.onAction : colours.ink} /></View>
      <Words kind="small">{label}</Words>
    </Pressable>
  );
}

function HintCard({ hint, why, size }: { hint: Hint; why: boolean; size: number }) {
  const theme = useTheme();
  const { askHint, takeHint, closeHint } = usePlay();
  return (
    <Card>
      <Words live>{hintWords(theme, size, hint, why ? 'why' : 'where')}</Words>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button quiet label="I've got it" onPress={closeHint} style={{ flex: 1 }} />
        <Button label={why ? 'Do it' : 'Show me why'} onPress={why ? takeHint : askHint} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

/** The first level explains itself: what the next reason is, and what to do with a finger. */
function Coach({ session }: { session: Session }) {
  const theme = useTheme();
  const { words } = theme;
  const seen = useProgress((p) => p.rulesSeen);
  const undo = usePlay((p) => p.undo);
  const hint = findHint(session, true);
  if (!hint) return null;
  const wrong = session.event.kind === 'wrong';
  const act = wrong ? `Undo gives the ${words.life} back.` : hint.kind === 'fix' ? 'Tap it again to clear it.' : hint.step.place === undefined ? 'Tap the marked squares to cross them out, or slide across them.' : `Double tap it to place the ${words.piece.one}.`;
  return (
    <Card>
      <Words live>{wrong ? `${words.wrong}.` : hintWords(theme, session.board.size, hint, 'why')}</Words>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Words kind="number" style={{ flex: 1 }}>{act}</Words>
        <Button quiet label={wrong ? 'Undo' : 'Skip'} onPress={wrong ? undo : seen} style={{ minWidth: 88 }} />
      </View>
    </Card>
  );
}

function OutOfLives() {
  const { words } = useTheme();
  const { goOn, restart } = usePlay();
  return (
    <Card>
      <Words kind="heading" live>{words.outOfLives.title}</Words>
      <Words>{words.outOfLives.body}</Words>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button quiet label="Start again" onPress={restart} style={{ flex: 1 }} />
        <Button label="Keep going" onPress={goOn} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

function Won({ session, seconds, next, day }: { session: Session; seconds: number; next(): void; day: boolean }) {
  const { words, colours } = useTheme();
  const streak = useProgress((p) => p.streak);
  const short = useWindowDimensions().height < 720;
  const facts = [day ? [clock(seconds), 'time'] : [session.score, 'points'], ...(session.bestRun > 1 ? [[session.bestRun, 'best run']] : []), ...(!day && streak > 1 ? [[streak, 'levels in a row']] : [])];
  return (
    <Animated.View entering={FadeIn.duration(motion.finish)} style={{ gap: 8, alignItems: 'center', paddingBottom: 4 }}>
      <Words kind="title" live colour={colours.onStage} style={{ textAlign: 'center' }}>{words.won[session.board.seed % words.won.length]}</Words>
      {!short && <Words colour={colours.onStage} style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words>}
      <View style={{ flexDirection: 'row', gap: 28 }}>
        {facts.map(([value, name]) => <View key={name} style={{ alignItems: 'center' }}><Words kind="heading" colour={colours.onStage}>{value}</Words><Words kind="small" colour={colours.onStage}>{name}</Words></View>)}
      </View>
      <Button label={day ? 'Done' : 'Next level'} onPress={next} style={{ alignSelf: 'stretch', marginTop: 6 }} />
    </Animated.View>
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

function Rules({ close }: { close(): void }) {
  const { words } = useTheme();
  const { piece } = words;
  const rules = [`One ${piece.one} in every row and every column.`, `One ${piece.one} in every colour.`, `No two ${piece.many} touch, not even at a corner.`];
  return (
    <Popup close={close}>
      <Words kind="title">The rules</Words>
      {rules.map((r, i) => <View key={r} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}><RuleSigns size={48} only={i} /><Words style={{ flex: 1 }}>{r}</Words></View>)}
      <Words>Tap a square to cross it out. Double tap to place a {piece.one}. Slide to cross out several.</Words>
      <Button label="Back to the board" onPress={close} />
    </Popup>
  );
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
