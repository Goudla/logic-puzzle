import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isHard } from '../../engine/level-path';
import { LIVES, type Hint, type Session, findHint, regionsLeft } from '../../engine/session';
import { feel } from '../../lib/feedback';
import { type Theme, useTheme } from '../../theme';
import { Icon, type IconName } from '../../ui/Icon';
import { Button, IconButton, Screen, Sheet, Words } from '../../ui/kit';
import { useProgress } from '../progress';
import { Board, type Pointer } from './Board';
import { hintWords } from './hint-words';
import { type Slot, usePlay } from './store';

/** Cells stay at 44 points or more, so a finger can tell them apart. */
const SMALLEST_CELL = 44;

export function PlayScreen({ slot }: { slot: Slot }) {
  const theme = useTheme();
  const { width: screen, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.floor(Math.min(screen - 16, 604, height - insets.top - insets.bottom - 330));
  const largest = Math.max(8, Math.min(10, Math.floor(width / SMALLEST_CELL)));
  const { session, hint, seconds, open, tick, tap, place, note } = usePlay();
  const settings = useProgress((p) => p.settings);
  const still = useReducedMotion() || settings.lessMovement;
  const seenRules = useProgress((p) => p.seenRules);
  const [rules, setRules] = useState(false);
  const slotKey = slot.kind === 'level' ? slot.n : slot.date;

  // The size is settled when a board opens, so turning the phone never swaps the board.
  useEffect(() => { void open(slot, largest); }, [slotKey]);

  useEffect(() => {
    const timer = setInterval(() => { if (AppState.currentState === 'active') tick(); }, 1000);
    return () => clearInterval(timer);
  }, [tick]);

  useEffect(() => {
    if (!session?.turn) return;
    const { kind } = session.event;
    if (kind !== 'start' && kind !== 'redo' && kind !== 'goOn' && kind !== 'restart') feel(kind, theme.sounds, settings);
  }, [session?.turn]);

  const next = useCallback(() => (slot.kind === 'level' ? router.replace(`/play/${slot.n + 1}`) : router.dismissTo('/')), [slot]);
  if (!session) return <Screen>{null}</Screen>;
  const { board, status } = session;
  const coached = slot.kind === 'level' && slot.n === 1 && !seenRules;
  const shown = coached ? findHint(session, true) : hint?.found;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52 }}>
        <IconButton icon="back" label="Home" onPress={() => router.dismissTo('/')} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Words kind="heading">{slot.kind === 'level' ? `Level ${slot.n}` : 'Today'}</Words>
          {(isHard(board.level) || slot.kind === 'day') && <Words kind="small" colour={theme.colours.quiet}>{slot.kind === 'day' ? clock(seconds) : 'Hard one'}</Words>}
        </View>
        <Lives left={session.lives} />
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Read the rules" onPress={() => setRules(true)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Words kind="small" style={{ textAlign: 'center' }}>One in every row, column and colour. None touching.</Words>
      </Pressable>
      <Left session={session} />

      <View style={{ alignItems: 'center', marginTop: 10, marginHorizontal: -8 }}>
        <Board board={board} cells={session.cells} width={width} event={session.event} pointer={shown && status === 'playing' ? pointerOf(shown, coached || hint?.stage === 'why') : null} patterns={settings.patterns} still={still}
          won={status === 'won'} locked={status !== 'playing'} onTap={tap} onPlace={place} onNote={note} />
      </View>

      <View style={{ flex: 1, justifyContent: 'space-evenly', minHeight: 170 }}>
        {coached && status === 'playing' ? <Coach session={session} /> : hint ? <HintCard hint={hint.found} why={hint.stage === 'why'} size={board.size} /> : <Feedback session={session} />}
        <Tools />
      </View>

      {status === 'outOfLives' && <OutOfLives />}
      {status === 'won' && <Won session={session} seconds={seconds} next={next} day={slot.kind === 'day'} />}
      {rules && <Rules close={() => setRules(false)} />}
    </Screen>
  );
}

function pointerOf(hint: Hint, why: boolean): Pointer {
  if (hint.kind === 'fix') return { look: why ? hint.cells : [], out: [] };
  const { because, ruleOut, place } = hint.step;
  return { look: because, out: why ? ruleOut : [], place: why ? place : undefined };
}

function Lives({ left }: { left: number }) {
  const { colours } = useTheme();
  return (
    <View accessible accessibilityLabel={`${left} of ${LIVES} lives left`} testID="lives" style={{ flexDirection: 'row', gap: 2, minWidth: 48 }}>
      {Array.from({ length: LIVES }, (_, i) => <Icon key={i} name="life" size={22} colour={i < left ? colours.wrong : colours.line} fill={i < left ? colours.wrong : 'none'} />)}
    </View>
  );
}

/** The colours that still need a piece. */
function Left({ session }: { session: Session }) {
  const theme = useTheme();
  const left = regionsLeft(session);
  return (
    <View accessible accessibilityLabel={`Still to do: ${left.map((r) => theme.regions[r].name).join(', ')}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, minHeight: 26 }}>
      {Array.from({ length: session.board.size }, (_, r) => (
        <View key={r} style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: theme.colours.ink, backgroundColor: theme.regions[r].fill, opacity: left.includes(r) ? 1 : 0.4, alignItems: 'center', justifyContent: 'center' }}>
          {!left.includes(r) && <Icon name="tick" size={18} colour={theme.colours.ink} />}
        </View>
      ))}
    </View>
  );
}

function Feedback({ session }: { session: Session }) {
  const { words, colours } = useTheme();
  const { event, run } = session;
  const says = event.kind === 'wrong' ? words.wrong : event.kind === 'right' && run > 1 ? `${run} in a row` : session.turn ? '' : 'Tap to cross out. Double tap to place.';
  return <View style={{ minHeight: 28 }}><Words live kind="number" colour={event.kind === 'wrong' ? colours.wrong : colours.ink} style={{ textAlign: 'center' }}>{says}</Words></View>;
}

/** The first level explains itself: what the next reason is, and what to do with a finger. */
function Coach({ session }: { session: Session }) {
  const theme = useTheme();
  const seen = useProgress((p) => p.rulesSeen);
  const hint = findHint(session, true);
  if (!hint) return null;
  const act = hint.kind === 'fix' ? 'Tap it again to clear it.' : hint.step.place === undefined ? 'Tap the marked squares to cross them out, or slide across them.' : `Double tap it to place the ${theme.words.piece.one}.`;
  return (
    <View style={{ backgroundColor: theme.colours.card, borderRadius: 18, padding: 14, gap: 6 }}>
      <Words live>{session.event.kind === 'wrong' ? `${theme.words.wrong}. Undo gives the life back.` : hintWords(theme, session.board.size, hint, 'why')}</Words>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Words style={{ flex: 1, fontWeight: '700' }}>{act}</Words>
        <Pressable accessibilityRole="button" onPress={seen} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><Words kind="small" style={{ textDecorationLine: 'underline' }}>Skip</Words></Pressable>
      </View>
    </View>
  );
}

function HintCard({ hint, why, size }: { hint: Hint; why: boolean; size: number }) {
  const theme = useTheme();
  const { askHint, takeHint, closeHint } = usePlay();
  return (
    <View style={{ backgroundColor: theme.colours.card, borderRadius: 18, padding: 14, gap: 10 }}>
      <Words live>{hintWords(theme, size, hint, why ? 'why' : 'where')}</Words>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button quiet label="Close" onPress={closeHint} style={{ flex: 1, minHeight: 48 }} />
        <Button label={why ? 'Do it' : 'Show me why'} onPress={why ? takeHint : askHint} style={{ flex: 2, minHeight: 48 }} />
      </View>
    </View>
  );
}

function Tools() {
  const { undo, ruleOut, placeOne, askHint } = usePlay();
  const { colours } = useTheme();
  const tools: [IconName, string, () => void][] = [['undo', 'Undo', undo], ['ruleOut', 'Rule out', ruleOut], ['placeOne', 'Place one', placeOne], ['hint', 'Hint', askHint]];
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {tools.map(([icon, label, act]) => (
        <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={act} style={({ pressed }) => ({ flex: 1, minHeight: 68, borderRadius: 18, backgroundColor: colours.card, alignItems: 'center', justifyContent: 'center', gap: 4, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
          <Icon name={icon} colour={colours.ink} />
          <Words kind="small">{label}</Words>
        </Pressable>
      ))}
    </View>
  );
}

function OutOfLives() {
  const { words, Hero } = useTheme();
  const { goOn, restart } = usePlay();
  return (
    <Sheet>
      <Hero mood="sad" size={120} />
      <Words kind="title">{words.outOfLives.title}</Words>
      <Words style={{ textAlign: 'center' }}>{words.outOfLives.body}</Words>
      <Button label="Keep going" onPress={goOn} style={{ alignSelf: 'stretch' }} />
      <Button quiet label="Start this board again" onPress={restart} style={{ alignSelf: 'stretch' }} />
    </Sheet>
  );
}

function Won({ session, seconds, next, day }: { session: Session; seconds: number; next(): void; day: boolean }) {
  const { words, Hero, colours } = useTheme();
  const streak = useProgress((p) => p.streak);
  const facts: [string, string][] = [day ? ['Time', clock(seconds)] : ['Score', String(session.score)], ['Best run', String(session.bestRun)], ...(day ? [] : [['Levels in a row', String(streak)] as [string, string]])];
  return (
    <Sheet>
      <Hero mood="happy" size={150} />
      <Words kind="title">{words.won[session.board.seed % words.won.length]}</Words>
      <Words style={{ textAlign: 'center' }}>{trueThing(session, words)}</Words>
      <View style={{ flexDirection: 'row', gap: 24 }}>
        {facts.map(([name, value]) => <View key={name} style={{ alignItems: 'center' }}><Words kind="number">{value}</Words><Words kind="small" colour={colours.quiet}>{name}</Words></View>)}
      </View>
      <Button label={day ? 'Done' : 'Next level'} onPress={next} style={{ alignSelf: 'stretch' }} />
      {!day && <Button quiet label="Home" onPress={() => router.dismissTo('/')} style={{ alignSelf: 'stretch' }} />}
    </Sheet>
  );
}

/** One true thing about how it went. */
function trueThing({ helps, lives, board }: Session, { piece }: Theme['words']): string {
  const helped = helps.hint + helps.ruleOut + helps.placeOne;
  if (!helped && lives === LIVES) return 'No help and no mistakes.';
  if (!helped) return 'You did it all without help.';
  if (lives === LIVES) return `Every ${piece.one} right the first time.`;
  return `All ${board.size} ${piece.many} are home.`;
}

export function Rules({ close }: { close(): void }) {
  const { words } = useTheme();
  const rules = [`One ${words.piece.one} in every row and every column.`, `One ${words.piece.one} in every colour.`, `No two ${words.piece.many} touch, not even at a corner.`];
  return (
    <Sheet>
      <Words kind="title">The rules</Words>
      {rules.map((r, i) => <View key={r} style={{ flexDirection: 'row', gap: 12, alignSelf: 'stretch' }}><Words kind="number">{i + 1}</Words><Words style={{ flex: 1 }}>{r}</Words></View>)}
      <Words style={{ alignSelf: 'stretch' }}>Tap a square to cross it out. Double tap to place a {words.piece.one}. Slide to cross out several.</Words>
      <Button label="Got it" onPress={close} style={{ alignSelf: 'stretch' }} />
    </Sheet>
  );
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
