import { type ReactNode, memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { type AccessibilityActionEvent, Platform, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, FadeIn, FadeOut, ZoomIn, ZoomOut, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { G, Mask, Path, Rect } from 'react-native-svg';
import { type Board as BoardShape, colOf, rowOf } from '../../engine/board';
import { type Clash, type GameEvent, isPiece } from '../../engine/session';
import { type HopStep, type PieceMood, type Theme, useTheme } from '../../theme';
import { useWords } from '../../words';
import { motion } from '../../ui/motion';
import { clockOf } from './use-stories';
import { useAfter } from '../../ui/use-after';
import type { Spot } from './two-taps';
import { useBoardTouch } from './useBoardTouch';
import { Comes, GroundComes, landed } from './Building';
import { inTurn } from '../../theme/ground';

/** `lit` stays bright, `look` gets a ring, `gone` can't be used any more, `out` is about to be crossed out and `place` to get a piece. */
export type Pointer = { readonly lit: readonly number[]; readonly look: readonly number[]; readonly out: readonly number[]; readonly gone: readonly number[]; readonly place?: number; /** Crosses that are in the wrong place. */ readonly fix: readonly number[]; /** Shows the crosses and the piece it would add. Without it the squares wait empty for a finger. */ readonly preview: boolean };

type Props = {
  readonly board: BoardShape;
  readonly cells: string;
  readonly width: number;
  readonly event: GameEvent;
  /** The pieces that a wrong try clashed with, for as long as that shows. */
  readonly upset?: readonly number[];
  /** What the last wrong try broke, so that a line can show it. */
  readonly clash?: readonly Clash[];
  /** Crosses that have just all come right, and how far each is from its piece. */
  readonly ripple?: ReadonlyMap<number, number>;
  /** Pieces that something nice just happened to. */
  readonly glad?: readonly number[];
  /** The whole board celebrates for a moment. */
  readonly party?: boolean;
  readonly pointer: Pointer | null;
  readonly patterns: boolean;
  readonly still: boolean;
  /** The regions are only just rising, so what stands on them waits for its own. */
  readonly rising?: boolean;
  /** A piece acts out its success when it lands: a bump, a breath, and out with the ember. */
  readonly tells?: boolean;
  readonly won: boolean;
  readonly locked: boolean;
  onTap(cell: number, at?: Spot, down?: number): void;
  onPlace(cell: number): void;
  onNote(cells: readonly number[], on: boolean): void;
  onPass(): void;
  onTouch?(): void;
  /** A drag may start anywhere, on a piece too. */
  readonly anywhere?: boolean;
};

const web = Platform.OS === 'web';
const SAME_TOUCH = 60;

export const Board = memo(function Board({ board, cells, width, event, upset, clash, ripple, glad, party = false, pointer, patterns, still, rising = false, tells = false, won, locked, onTap, onPlace, onNote, onPass, onTouch, anywhere }: Props) {
  const theme = useTheme();
  const cell = width / board.size;
  const opened = useAfter(true, 0);
  const turns = useMemo(() => new Map(inTurn(board.size, board.regions).map(({ region, turn }) => [region, landed(turn)])), [board]);
  // The crosses are there at once for the game. The picture lets the helper bring them one by one.
  const bringing = !still && event.kind === 'note' && event.helped && theme.Helper ? event.cells : null;
  const brought = useMemo(() => bringing && shortest(bringing, board.size), [bringing, board.size]);
  // A finger doesn't wait for the helper: what it was still to bring is there at once. The square under it may have looked empty, so that touch does nothing to it.
  const [hurried, setHurried] = useState<readonly number[] | null>(null);
  const begun = useRef({ cells: brought, at: 0, shown: Infinity });
  if (begun.current.cells !== brought) begun.current = { cells: brought, at: Date.now(), shown: Infinity };
  const unseen = (c: number) => {
    const [k, now, { at, shown }] = [brought?.indexOf(c) ?? -1, Date.now(), begun.current];
    // One touch is told of twice, as the start of a tap and of a drag.
    return k >= 0 && now - at < broughtAt(k) && now - shown < SAME_TOUCH;
  };
  const touched = () => { if (brought && hurried !== brought) { begun.current.shown = Date.now(); setHurried(brought); } onTouch?.(); };
  const { gesture, drag, pressed } = useBoardTouch({ size: board.size, cell, cells, locked, onTap, onNote, onPass, unseen, onTouch: touched, anywhere });
  const letterOf = (i: number) => (drag?.cells.includes(i) && cells[i] === (drag.on ? '.' : 'n') ? (drag.on ? 'n' : '.') : cells[i]);

  return (
    <GestureDetector gesture={gesture}>
      <View testID="board" style={{ width, height: width }} accessibilityRole="none">
        <theme.Ground size={board.size} regions={board.regions} width={width} patterns={patterns} Part={GroundComes} />
        {clash?.length && event.kind === 'wrong' ? <Clashing key={event.cells[0]} cell={event.cells[0]} clash={clash} board={board} side={cell} width={width} theme={theme} still={still} /> : null}
        {pressed !== null && '.n'.includes(cells[pressed]) && <Pressed index={pressed} size={board.size} cell={cell} theme={theme} />}
        {[...cells].map((_, i) => (
          <Cell key={i} index={i} letter={letterOf(i)} board={board} cell={cell} theme={theme} mood={upset?.includes(i) ? 'wrong' : party || glad?.includes(i) ? 'happy' : moodOf(i, cells, event, won)} still={still}
            just={'cells' in event && event.cells.includes(i)} asked={pointer?.place === i ? 'place' : pointer?.fix.includes(i) ? 'fix' : pointer?.out.includes(i) ? 'out' : undefined} onNote={onNote} onPlace={onPlace} locked={locked} won={won} party={party} tells={tells} hurries={isPiece(cells[i]) && (event.kind === 'right' || event.kind === 'won') && !event.cells.includes(i)} opened={opened} late={brought && hurried !== brought && brought.includes(i) ? broughtAt(brought.indexOf(i)) : 0} ripple={still ? undefined : ripple?.get(i)} waits={rising ? turns.get(board.regions[i]) : undefined} />
        ))}
        {brought && hurried !== brought && <Hopping key={brought.join()} cells={brought} size={board.size} side={cell} theme={theme} />}
        {pointer && <Pointing key={`${pointer.out} ${pointer.place} ${pointer.look}`} still={still} pointer={pointer} regions={board.regions} size={board.size} width={width} theme={theme} />}
      </View>
    </GestureDetector>
  );
});

const moodOf = (i: number, cells: string, event: GameEvent, won: boolean): PieceMood =>
  won || ((event.kind === 'right' || event.kind === 'won') && event.cells.includes(i)) ? 'happy' : cells[i] === 'w' ? 'wrong' : 'calm';

/** The square under the finger answers at once, before it is known whether this is a tap or a drag. */
const Pressed = ({ index, size, cell, theme }: { index: number; size: number; cell: number; theme: Theme }) => {
  const { gap, round } = theme.board;
  return <View pointerEvents="none" testID="pressed" style={{ position: 'absolute', left: colOf(size, index) * cell + gap / 2, top: rowOf(size, index) * cell + gap / 2, width: cell - gap, height: cell - gap, borderRadius: (cell - gap) * round, backgroundColor: theme.colours.tray, opacity: 0.2 }} />;
};

/** The inked line round a land, so that the dimming takes all of it or none. On a square 100 wide. */
const RIM = 9;

/** A hint turns the lights down on everything it isn't about, and shows in place what it would add. */
function Pointing({ pointer, still, regions, size, width, theme }: { pointer: Pointer; still: boolean; regions: readonly number[]; size: number; width: number; theme: Theme }) {
  const cell = width / size;
  const { colours, Piece, board: { gap, round, cut, busy, dim } } = theme;
  const side = cell - gap;
  const at = (i: number) => ({ x: colOf(size, i) * cell + gap / 2, y: rowOf(size, i) * cell + gap / 2 });
  /** A drawing under a cross is hidden, as it is once the cross is really there. */
  const clear = (i: number) => busy && <View style={{ position: 'absolute', width: side * 0.84, height: side * 0.84, borderRadius: side * 0.16, backgroundColor: theme.regions[regions[i]].fill }} />;
  const dark = Array.from({ length: size * size }, (_, i) => i).filter((i) => !pointer.lit.includes(i));
  /** One thing after another, as the sentence has them. However many there are, the last one isn't late. */
  const { look, first, step, most } = motion.point;
  const pause = pointer.look.length || pointer.gone.length ? first : look;
  const turn = (k: number, of: number) => pause + k * Math.min(step, most / Math.max(1, of));
  const comes = (at: number) => (still ? undefined : FadeIn.delay(at).duration(motion.point.in).reduceMotion(ReduceMotion.System));
  // A phone cuts off what is drawn outside the picture, and a ring runs round its square.
  const room = 6;
  const whole = [...new Set(regions)].filter((r) => regions.every((at, i) => at !== r || pointer.lit.includes(i)));
  const name = `lit${useId().replaceAll(/\W/g, '')}`;
  /** A line round one square, `inside` its edge. It follows the board's own borders if they aren't straight. */
  const ring = (i: number, inside: number, key: string, stroke: string, wide: number, dash?: readonly number[]) => {
    const by = cut ? (cell - inside * 2) / 100 : 1;
    const line = { fill: 'none', stroke, strokeWidth: wide / by, strokeDasharray: dash?.map((d) => d / by) };
    if (!cut) return <Rect key={key} x={at(i).x + inside} y={at(i).y + inside} width={side - inside * 2} height={side - inside * 2} rx={side * round} {...line} />;
    const [x, y] = [at(i).x + side / 2, at(i).y + side / 2];
    return <Path key={key} d={cut(size, (c) => c === i)} transform={`translate(${x} ${y}) scale(${by}) translate(${-x * (100 / cell)} ${-y * (100 / cell)})`} {...line} />;
  };
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width, height: width }}>
      {/* The dimming is one solid shape on a layer of its own, made see-through as a whole. See-through paint can end up on itself twice. */}
      <View style={{ position: 'absolute', left: -room, top: -room, opacity: dim[1] }}>
        <Svg width={width + room * 2} height={width + room * 2} viewBox={`${-room} ${-room} ${width + room * 2} ${width + room * 2}`}>
          {cut
            ? (
              <>
                <Mask id={name} maskUnits="userSpaceOnUse" x={-room} y={-room} width={width + room * 2} height={width + room * 2}>
                  <Rect x={-room} y={-room} width={width + room * 2} height={width + room * 2} fill="white" />
                  {!!pointer.lit.length && <Path d={cut(size, (i) => pointer.lit.includes(i))} transform={`scale(${cell / 100})`} fill="black" stroke="black" strokeWidth={2} />}
                  {/* A land that is lit as a whole keeps its own dark line. */}
                  {whole.length > 0 && <Path d={cut(size, (i) => whole.includes(regions[i]))} transform={`scale(${cell / 100})`} fill="black" stroke="black" strokeWidth={RIM} />}
                </Mask>
                <G mask={`url(#${name})`}><Path d={cut(size, () => true)} transform={`scale(${cell / 100})`} fill={dim[0]} stroke={dim[0]} strokeWidth={RIM} /></G>
              </>
            )
            : dark.map((i) => <Rect key={`d${i}`} {...at(i)} width={side} height={side} rx={side * round} fill={dim[0]} />)}
        </Svg>
      </View>
      {pointer.place !== undefined && pointer.preview && busy && <View style={{ position: 'absolute', left: at(pointer.place).x, top: at(pointer.place).y, width: side, height: side, borderRadius: side * round, backgroundColor: theme.regions[regions[pointer.place]].fill }} />}
      {pointer.look.length > 0 && <Animated.View entering={comes(look)} style={{ position: 'absolute', left: -room, top: -room }}><Svg width={width + room * 2} height={width + room * 2} viewBox={`${-room} ${-room} ${width + room * 2} ${width + room * 2}`}>
        {pointer.look.map((i) => ring(i, cut ? 0 : 1.5, `l${i}`, colours.tray, 6))}
        {pointer.look.map((i) => ring(i, cut ? 0 : 1.5, `m${i}`, colours.point, 3))}
      </Svg></Animated.View>}
      <Animated.View entering={comes(pause)} style={{ position: 'absolute', left: -room, top: -room }}><Svg width={width + room * 2} height={width + room * 2} viewBox={`${-room} ${-room} ${width + room * 2} ${width + room * 2}`}>
        {(pointer.preview || pointer.place === undefined ? pointer.out : [...pointer.out, pointer.place]).map((i) => ring(i, cut ? 4.5 : 2, `o${i}`, colours.tray, 2.2, [5, 4]))}
      </Svg></Animated.View>
      {pointer.preview && pointer.out.map((i, k) => <Animated.View key={i} entering={comes(turn(k, pointer.out.length))} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, alignItems: 'center', justifyContent: 'center' }}>{clear(i)}<View style={{ opacity: 0.85 }}><Cross size={side * 0.62} theme={theme} /></View></Animated.View>)}
      {pointer.gone.map((i) => <Animated.View key={i} entering={comes(look)} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, alignItems: 'center', justifyContent: 'center' }}>{clear(i)}<View style={{ opacity: 0.85 }}><Cross size={side * 0.46} theme={theme} /></View></Animated.View>)}
      {pointer.place !== undefined && pointer.preview && <Animated.View testID="shown" entering={comes(turn(pointer.out.length, pointer.out.length + 1))} style={{ position: 'absolute', left: at(pointer.place).x, top: at(pointer.place).y, width: side, height: side, alignItems: 'center', justifyContent: 'center' }}><Piece mood="calm" size={side * 0.94} still /></Animated.View>}
    </View>
  );
}

type CellProps = {
  index: number; letter: string; board: BoardShape; cell: number; theme: Theme; mood: PieceMood; just: boolean; /** The board has been there for a moment, so what comes now is new. */ opened: boolean; /** A cross that somebody has to bring first. */ late: number; ripple?: number; /** When the region under it has risen. */ waits?: number; /** What a hint points at here. */ asked?: 'out' | 'place' | 'fix'; won: boolean; party: boolean; tells: boolean; /** The next piece has landed, so what this one still has to do comes now. */ hurries: boolean; still: boolean; locked: boolean;
  onNote(cells: readonly number[], on: boolean): void; onPlace(cell: number): void;
};

const Cell = memo(function Cell({ index, letter, board, cell, theme, mood, just, opened, late, ripple, waits, asked, won, party, tells, hurries, still, locked, onNote, onPlace }: CellProps) {
  const { w, locale } = useWords();
  const { size, regions } = board;
  const [row, col] = [rowOf(size, index), colOf(size, index)];
  const region = theme.regions[regions[index]];
  const state = isPiece(letter) ? theme.words.piece : letter === 'w' ? theme.words.noPiece : letter === 'n' ? w.board.crossed : w.board.empty;
  const label = [w.board.square(row + 1, col + 1, theme.words.regions[regions[index]], state), asked === 'out' ? w.board.markedOut : asked === 'fix' ? w.board.wrongPlace : asked && theme.words.goesHere].filter(Boolean).join(', ');
  // Without a finger there is nothing to tell two taps from a double tap, so placing has its own key and its own action.
  // Where a hint has just said that a piece goes, that is what a screen reader's double tap does.
  const toggle = () => { if (asked === 'place') onPlace(index); else if (letter === '.' || letter === 'n') onNote([index], letter === '.'); };
  const arriving = still ? undefined : ZoomIn.springify().damping(just ? motion.land.livelyDamping : motion.land.damping).stiffness(motion.land.stiffness).reduceMotion(ReduceMotion.System);
  const leaving = still ? undefined : ZoomOut.duration(motion.leave).reduceMotion(ReduceMotion.System);
  const act = ({ nativeEvent }: AccessibilityActionEvent) => (nativeEvent.actionName === 'place' ? onPlace(index) : toggle());
  const { Piece } = theme;
  const feels = useFeeling(mood, won);
  return (
    <View
      testID={`cell-${index}`} accessible accessibilityRole="button" accessibilityLanguage={locale} accessibilityLabel={label} accessibilityState={{ disabled: locked }}
      accessibilityActions={[{ name: 'activate', label: asked === 'place' ? theme.words.place : letter === 'n' ? w.board.clear : w.board.cross }, { name: 'place', label: theme.words.place }]} onAccessibilityAction={act} onAccessibilityTap={toggle}
      {...(web ? keyboard(index, size, toggle, onPlace) : null)}
      style={{ position: 'absolute', left: col * cell, top: row * cell, width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}
    >
      {theme.board.busy && (letter === 'n' || isPiece(letter)) && <Late by={letter === 'n' ? late : 0}><Comes grows at={waits ?? 0} style={{ pointerEvents: 'none', position: 'absolute', width: cell * 0.84, height: cell * 0.84, borderRadius: cell * 0.16, backgroundColor: region.fill }}>{null}</Comes></Late>}
      {letter === 'n' && (
        <Late by={late}>
        <Animated.View entering={opened && !still ? undefined : arriving} exiting={leaving} pointerEvents="none"><Cross size={cell * 0.6} theme={theme} fresh={opened && !still} ripple={ripple} /></Animated.View>
        </Late>
      )}
      {letter === 'w' && <WrongTry size={cell} theme={theme} fresh={just && !still} />}
      {isPiece(letter) && (
        <Animated.View entering={just || waits !== undefined ? undefined : arriving} exiting={leaving} pointerEvents="none">
          <Comes grows at={waits ?? 0} takes={motion.build.rise * 0.8}><Hop high={cell * 0.24} times={still ? 0 : won ? hop.times : party ? 1 : 0} after={hop.wait + (row + col) * (won ? hop.step : hop.party)}>{(hop) => <Land on={just && !still}><Acting on={tells && just && !still} hurries={hurries}>{(act) => <Piece mood={hop ?? act ?? feels} size={cell * 0.94} still={still} />}</Acting></Land>}</Hop></Comes>
        </Animated.View>
      )}
    </View>
  );
});

/** A feeling passes. Only a finished board stays happy, so the others can go on looking around. */
function useFeeling(mood: PieceMood, won: boolean): PieceMood {
  const [passed, setPassed] = useState<PieceMood | null>(null);
  useEffect(() => {
    if (won || mood === 'calm') return;
    const timer = setTimeout(() => setPassed(mood), motion.feeling);
    return () => { clearTimeout(timer); setPassed(null); };
  }, [mood, won]);
  return !won && passed === mood ? 'calm' : mood;
}

const STROKES = ['M4 4L16 16', 'M16 4L4 16'] as const;

/** Large and light, with a dark edge so it stands out on white as well as on blue. A fresh one is drawn in two strokes. */
function Cross({ size, theme, fresh = false, ripple }: { size: number; theme: Theme; fresh?: boolean; ripple?: number }) {
  const [wet] = useState(fresh);
  const dry = useAfter(wet, motion.stroke * 2 + 40);
  if (!wet || dry) return <Swelling after={ripple}><Ink size={size} theme={theme} d={STROKES.join('')} /></Swelling>;
  return <View style={{ width: size, height: size }}>{STROKES.map((d, i) => <Stroke key={d} second={i === 1} size={size}><Ink size={size} theme={theme} d={d} /></Stroke>)}</View>;
}

const Ink = ({ size, d, theme: { colours } }: { size: number; d: string; theme: Theme }) => (
  <Svg width={size} height={size} viewBox="0 0 20 20">
    <Path d={d} stroke={colours.crossEdge} strokeOpacity={0.9} strokeWidth={6.2} strokeLinecap="round" />
    <Path d={d} stroke={colours.cross} strokeWidth={3} strokeLinecap="round" />
  </Svg>
);

/** Swells for a moment when its turn comes. */
function Swelling({ after, children }: { after?: number; children: ReactNode }) {
  const size = useSharedValue(1);
  useEffect(() => { size.value = after === undefined ? 1 : withDelay(after * motion.ripple.step, withSequence(withTiming(1.28, { duration: motion.ripple.swell, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: motion.ripple.back }))); }, [after, size]);
  const swelling = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  return <Animated.View style={swelling}>{children}</Animated.View>;
}

/** Nothing till it is time. */
function Late({ by, children }: { by: number; children: ReactNode }) {
  const [wait] = useState(by);
  const now = useAfter(true, wait);
  // It may be told on the way that there is nothing to wait for any more.
  return wait && by && !now ? null : children;
}

/** The squares in the order that takes the fewest steps, so that nobody goes back over what is done. */
function shortest(cells: readonly number[], size: number): readonly number[] {
  if (cells.length > 5) return cells;
  const step = (a: number, b: number) => Math.hypot(colOf(size, a) - colOf(size, b), rowOf(size, a) - rowOf(size, b));
  const orders = (left: readonly number[]): number[][] => (left.length ? left.flatMap((c) => orders(left.filter((x) => x !== c)).map((rest) => [c, ...rest])) : [[]]);
  const long = (order: readonly number[]) => order.slice(1).reduce((sum, c, k) => sum + step(order[k], c), 0);
  return orders(cells).reduce((best, order) => (long(order) < long(best) - 0.01 ? order : best));
}

/** When the helper has drawn its cross in a square, counting from nought. */
const broughtAt = (k: number) => motion.hops.jump + k * (motion.hops.jump + motion.hops.draw);

/** The helper jumps from one square to the next, crosses each out, and is gone. */
function Hopping({ cells, size, side, theme: { Helper } }: { cells: readonly number[]; size: number; side: number; theme: Theme }) {
  const { jump, draw, leave } = motion.hops;
  const [at, setAt] = useState({ k: 0, busy: false });
  const [x, y, high, big] = [useSharedValue(0), useSharedValue(0), useSharedValue(0), useSharedValue(0.4)];
  const over = useAfter(true, cells.length * (jump + draw) + leave);
  useEffect(() => {
    const spot = (k: number) => ({ x: colOf(size, cells[k]) * side, // Beside its cross, so that the cross is seen. On the top row it stands below, or the key would cover it.
      y: rowOf(size, cells[k]) * side + side * (rowOf(size, cells[k]) ? -0.42 : 0.5) });
    x.value = spot(0).x; y.value = spot(0).y;
    big.value = withSequence(withTiming(1, { duration: jump }), withDelay((cells.length - 1) * (jump + draw) + draw, withTiming(0, { duration: leave })));
    const timers = cells.flatMap((_, k) => {
      const go = () => {
        setAt({ k, busy: false });
        if (k) { x.value = withTiming(spot(k).x, { duration: jump }); y.value = withTiming(spot(k).y, { duration: jump }); }
        high.value = withSequence(withTiming(1, { duration: jump / 2, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: jump / 2, easing: Easing.in(Easing.quad) }));
      };
      if (!k) go();
      return [...(k ? [setTimeout(go, k * (jump + draw))] : []), setTimeout(() => setAt({ k, busy: true }), k * (jump + draw) + jump)];
    });
    return () => timers.forEach(clearTimeout);
  }, [cells, size, side, jump, draw, leave, x, y, high, big]);
  const going = useAnimatedStyle(() => ({ opacity: Math.min(1, big.value * 1.6), transform: [{ translateX: x.value }, { translateY: y.value - high.value * side * 0.55 }, { scale: big.value }] }));
  if (over || !Helper) return null;
  return <Animated.View testID="helper" aria-hidden pointerEvents="none" style={[{ position: 'absolute', left: side * 0.45, top: 0, width: side, height: side }, going]}><Helper size={side} busy={at.busy} /></Animated.View>;
}

/** One stroke grows out of the corner where the pen comes down. */
function Stroke({ second, size, children }: { second: boolean; size: number; children: ReactNode }) {
  const long = useSharedValue(0);
  useEffect(() => { long.value = withDelay(second ? motion.stroke : 0, withTiming(1, { duration: motion.stroke, easing: Easing.out(Easing.quad) })); }, [long, second]);
  const growing = useAnimatedStyle(() => ({ opacity: long.value > 0 ? 1 : 0, transform: [{ scale: 0.15 + 0.85 * long.value }] }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, transformOrigin: second ? '80% 20%' : '20% 20%' }, growing]}>{children}</Animated.View>;
}

/** What a wrong try broke: a dashed line to the piece it clashes with, or round the land they share. It lies under the pieces and goes by itself. */
function Clashing({ cell, clash, board: { size, regions }, side, width, theme, still }: { cell: number; clash: readonly Clash[]; board: BoardShape; side: number; width: number; theme: Theme; still: boolean }) {
  const { colours, board: { cut } } = theme;
  const { wait, draw, stay, fade } = motion.clash;
  const over = useAfter(true, wait + draw + stay);
  const land = clash.some(({ by }) => by.includes('region'));
  const middle = (i: number) => ({ x: (colOf(size, i) + 0.5) * side, y: (rowOf(size, i) + 0.5) * side });
  const lines = clash.filter(({ by }) => by.some((rule) => rule !== 'region'));
  const from = middle(cell);
  const dash = [6, 5];
  const room = 4;
  if (over) return null;
  return (
    <Animated.View testID="clash" aria-hidden pointerEvents="none" entering={still ? undefined : FadeIn.delay(wait).duration(draw).reduceMotion(ReduceMotion.System)} exiting={still ? undefined : FadeOut.duration(fade).reduceMotion(ReduceMotion.System)} style={{ position: 'absolute', left: -room, top: -room }}>
      <Svg width={width + room * 2} height={width + room * 2} viewBox={`${-room} ${-room} ${width + room * 2} ${width + room * 2}`}>
        {[[colours.key, 6.5], [colours.wrong, 3.4]].map(([ink, wide]) => (
          <G key={ink} fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
            {land && cut && <Path d={cut(size, (i) => regions[i] === regions[cell])} transform={`scale(${side / 100})`} strokeWidth={(+wide * 100) / side} strokeDasharray={ink === colours.wrong ? dash.map((d) => (d * 100) / side) : undefined} />}
            {lines.map(({ with: i }) => <Path key={i} d={`M${from.x} ${from.y}L${middle(i).x} ${middle(i).y}`} strokeWidth={wide} strokeDasharray={ink === colours.wrong ? dash : undefined} />)}
          </G>
        ))}
      </Svg>
    </Animated.View>
  );
}

/** The piece shows its face for a moment, shakes its head, and leaves a cross that stays. */
function WrongTry({ size, theme, fresh }: { size: number; theme: Theme; fresh: boolean }) {
  const { Piece, colours } = theme;
  const [arrived] = useState(fresh);
  const [face, setFace] = useState(fresh);
  const shake = useSharedValue(0);
  useEffect(() => {
    if (!arrived) return;
    shake.value = withSequence(...[-1, 1, -0.7, 0.7, 0].map((to) => withTiming(to, { duration: motion.shake })));
    const timer = setTimeout(() => setFace(false), motion.face);
    return () => clearTimeout(timer);
  }, [arrived, shake]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value * size * 0.1 }] }));
  return (
    <Animated.View pointerEvents="none" style={moving}>
      {/* On a light square of its own, or a red face in a red frame is lost on red land. */}
      {face && <View style={{ position: 'absolute', inset: -size * 0.05, borderRadius: size * 0.22, backgroundColor: colours.key }} />}
      {face
        ? <Piece mood="wrong" size={size * 0.94} />
        : <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: colours.key, alignItems: 'center', justifyContent: 'center' }}><Svg width={size * 0.44} height={size * 0.44} viewBox="0 0 20 20"><Path d="M4 4L16 16M16 4L4 16" stroke={colours.wrong} strokeWidth={3.8} strokeLinecap="round" /></Svg></View>}
      {/* Which one it was, when the piece it clashed with looks shocked too. */}
      {face && <View style={{ position: 'absolute', inset: -size * 0.05, borderRadius: size * 0.22, borderWidth: 3, borderColor: colours.wrong }} />}
    </Animated.View>
  );
}

const { hop, drop, story } = motion;
const { breaks: BREAKS, home: HOME, next: NEXT } = clockOf(false);
const PLAY: readonly (readonly [at: number, act: PieceMood | null])[] = [[story.land, 'landed'], [story.land + 120, 'happy'], ...(BREAKS > story.land ? [[BREAKS, 'calm'], [HOME, 'happy']] as const : []), [HOME + story.glad, null]];

/** The faces of a success, one after another, and a swell for joy as the light from its marker comes home to it. It goes on to the end whatever happens on the rest of the board, only sooner when the next piece has landed. */
function Acting({ on, hurries, children }: { on: boolean; hurries: boolean; children: (act: PieceMood | null) => ReactNode }) {
  const [acts] = useState(on);
  const [act, setAct] = useState<PieceMood | null>(on ? 'falling' : null);
  const size = useSharedValue(1);
  const began = useRef(0);
  useEffect(() => {
    if (!acts) return;
    const now = Date.now();
    began.current ||= now;
    const gone = now - began.current;
    const from = hurries ? Math.max(gone, NEXT) : gone;
    const timers = PLAY.filter(([at]) => at >= from).map(([at, next]) => setTimeout(() => setAct(next), at - from));
    if (HOME >= from) size.value = withDelay(HOME - from, withSequence(withTiming(1.2, { duration: 90, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 240, easing: Easing.out(Easing.back(1.8)) })));
    return () => timers.forEach(clearTimeout);
  }, [acts, hurries, size]);
  const swelling = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  return <Animated.View style={swelling}>{children(act)}</Animated.View>;
}

/** A placed piece falls the last little way. What the landing does to it is drawn, and never made by bending its picture. */
function Land({ on, children }: { on: boolean; children: ReactNode }) {
  const up = useSharedValue(on ? 1 : 0);
  useEffect(() => { if (on) up.value = withTiming(0, { duration: drop.fall, easing: Easing.in(Easing.quad) }); }, [on, up]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -26 }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** The steps of one hop, from the moment it begins. */
const HOP: readonly (readonly [at: number, step: HopStep])[] = [[0, 'gather'], [hop.gather, 'rising'], [hop.gather + hop.high, 'top'], [hop.gather + hop.falls, 'falling']];
const ONE_HOP = hop.gather + hop.up + hop.down;

/** One after another, every piece jumps: when the board is done, and once in the middle of a long run. Tells which drawn step it is at. */
export function Hop({ high, times, after, children }: { /** In points. */ high: number; times: number; after: number; children: (step: HopStep | null) => ReactNode }) {
  const up = useSharedValue(0);
  const [step, setStep] = useState<HopStep | null>(null);
  useEffect(() => {
    if (!times) return;
    up.value = withDelay(after, withRepeat(withSequence(withDelay(hop.gather, withTiming(1, { duration: hop.up, easing: Easing.out(Easing.quad) })), withTiming(0, { duration: hop.down, easing: Easing.in(Easing.quad) })), times));
    const end = after + times * ONE_HOP;
    const timers = Array.from({ length: times }, (_, n) => HOP.map(([at, next]) => setTimeout(() => setStep(next), after + n * ONE_HOP + at))).flat();
    timers.push(setTimeout(() => setStep('landed'), end), setTimeout(() => setStep(null), end + hop.landed));
    return () => { timers.forEach(clearTimeout); setStep(null); cancelAnimation(up); up.value = 0; };
  }, [times, after, up]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -high }] }), [high]);
  return <Animated.View style={style}>{children(step)}</Animated.View>;
}

/** Arrow keys move, space crosses out, enter places. */
function keyboard(index: number, size: number, toggle: () => void, onPlace: (c: number) => void): object {
  const steps: Record<string, number> = { ArrowUp: -size, ArrowDown: size, ArrowLeft: index % size ? -1 : 0, ArrowRight: index % size < size - 1 ? 1 : 0 };
  return {
    tabIndex: index === 0 ? 0 : -1,
    onKeyDown: (e: { key: string; repeat: boolean; preventDefault(): void }) => {
      if (e.key in steps) document.querySelector<HTMLElement>(`[data-testid="cell-${index + steps[e.key]}"]`)?.focus();
      else if (e.key === ' ') { if (!e.repeat) toggle(); }
      else if (e.key === 'Enter') { if (!e.repeat) onPlace(index); }
      else return;
      e.preventDefault();
    },
  };
}
