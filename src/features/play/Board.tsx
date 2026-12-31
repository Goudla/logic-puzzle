import { type ReactNode, memo, useEffect, useId, useState } from 'react';
import { type AccessibilityActionEvent, Platform, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, ZoomIn, ZoomOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { G, Mask, Path, Rect } from 'react-native-svg';
import { type Board as BoardShape, colOf, rowOf } from '../../engine/board';
import { type GameEvent, isPiece } from '../../engine/session';
import { type PieceMood, type Theme, useTheme } from '../../theme';
import { useWords } from '../../words';
import { motion } from '../../ui/motion';
import type { Spot } from './two-taps';
import { useBoardTouch } from './useBoardTouch';

/** `lit` stays bright, `look` gets a ring, `gone` can't be used any more, `out` is about to be crossed out and `place` to get a piece. */
export type Pointer = { readonly lit: readonly number[]; readonly look: readonly number[]; readonly out: readonly number[]; readonly gone: readonly number[]; readonly place?: number; /** Crosses that are in the wrong place. */ readonly fix: readonly number[]; /** Shows the crosses and the piece it would add. Without it the squares wait empty for a finger. */ readonly preview: boolean };

type Props = {
  readonly board: BoardShape;
  readonly cells: string;
  readonly width: number;
  readonly event: GameEvent;
  /** The pieces that a wrong try clashed with, for as long as that shows. */
  readonly upset?: readonly number[];
  /** Pieces that something nice just happened to. */
  readonly glad?: readonly number[];
  /** The whole board celebrates for a moment. */
  readonly party?: boolean;
  readonly pointer: Pointer | null;
  readonly patterns: boolean;
  readonly still: boolean;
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

export const Board = memo(function Board({ board, cells, width, event, upset, glad, party = false, pointer, patterns, still, tells = false, won, locked, onTap, onPlace, onNote, onPass, onTouch, anywhere }: Props) {
  const theme = useTheme();
  const cell = width / board.size;
  const { gesture, drag, pressed } = useBoardTouch({ size: board.size, cell, cells, locked, onTap, onNote, onPass, onTouch, anywhere });

  const letterOf = (i: number) => (drag?.cells.includes(i) && cells[i] === (drag.on ? '.' : 'n') ? (drag.on ? 'n' : '.') : cells[i]);

  return (
    <GestureDetector gesture={gesture}>
      <View testID="board" style={{ width, height: width }} accessibilityRole="none">
        <theme.Ground size={board.size} regions={board.regions} width={width} patterns={patterns} />
        {pressed !== null && '.n'.includes(cells[pressed]) && <Pressed index={pressed} size={board.size} cell={cell} theme={theme} />}
        {[...cells].map((_, i) => (
          <Cell key={i} index={i} letter={letterOf(i)} board={board} cell={cell} theme={theme} mood={upset?.includes(i) ? 'wrong' : party || glad?.includes(i) ? 'happy' : moodOf(i, cells, event, won)} still={still}
            just={'cells' in event && event.cells.includes(i)} asked={pointer?.place === i ? 'place' : pointer?.fix.includes(i) ? 'fix' : pointer?.out.includes(i) ? 'out' : undefined} onNote={onNote} onPlace={onPlace} locked={locked} won={won} party={party} tells={tells} />
        ))}
        {pointer && <Pointing pointer={pointer} regions={board.regions} size={board.size} width={width} theme={theme} />}
      </View>
    </GestureDetector>
  );
});

const moodOf = (i: number, cells: string, event: GameEvent, won: boolean): PieceMood =>
  won || (event.kind === 'right' && event.cells.includes(i)) ? 'happy' : cells[i] === 'w' ? 'wrong' : 'calm';

/** The square under the finger answers at once, before it is known whether this is a tap or a drag. */
const Pressed = ({ index, size, cell, theme }: { index: number; size: number; cell: number; theme: Theme }) => {
  const { gap, round } = theme.board;
  return <View pointerEvents="none" testID="pressed" style={{ position: 'absolute', left: colOf(size, index) * cell + gap / 2, top: rowOf(size, index) * cell + gap / 2, width: cell - gap, height: cell - gap, borderRadius: (cell - gap) * round, backgroundColor: theme.colours.tray, opacity: 0.2 }} />;
};

/** The inked line round a land, so that the dimming takes all of it or none. On a square 100 wide. */
const RIM = 9;

/** A hint turns the lights down on everything it isn't about, and shows in place what it would add. */
function Pointing({ pointer, regions, size, width, theme }: { pointer: Pointer; regions: readonly number[]; size: number; width: number; theme: Theme }) {
  const cell = width / size;
  const { colours, Piece, board: { gap, round, cut, busy, dim } } = theme;
  const side = cell - gap;
  const at = (i: number) => ({ x: colOf(size, i) * cell + gap / 2, y: rowOf(size, i) * cell + gap / 2 });
  /** A drawing under a cross is hidden, as it is once the cross is really there. */
  const clear = (i: number) => busy && <View style={{ position: 'absolute', width: side * 0.84, height: side * 0.84, borderRadius: side * 0.16, backgroundColor: theme.regions[regions[i]].fill }} />;
  const dark = Array.from({ length: size * size }, (_, i) => i).filter((i) => !pointer.lit.includes(i));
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
      <Svg width={width + room * 2} height={width + room * 2} viewBox={`${-room} ${-room} ${width + room * 2} ${width + room * 2}`} style={{ position: 'absolute', left: -room, top: -room }}>
        {pointer.look.map((i) => ring(i, cut ? 0 : 1.5, `l${i}`, colours.tray, 6))}
        {pointer.look.map((i) => ring(i, cut ? 0 : 1.5, `m${i}`, colours.point, 3))}
        {(pointer.preview || pointer.place === undefined ? pointer.out : [...pointer.out, pointer.place]).map((i) => ring(i, cut ? 4.5 : 2, `o${i}`, colours.tray, 2.2, [5, 4]))}
      </Svg>
      {pointer.preview && pointer.out.map((i) => <View key={i} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, alignItems: 'center', justifyContent: 'center', opacity: 0.85 }}>{clear(i)}<View><Cross size={side * 0.62} theme={theme} /></View></View>)}
      {pointer.gone.map((i) => <View key={i} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, alignItems: 'center', justifyContent: 'center', opacity: 0.85 }}>{clear(i)}<View><Cross size={side * 0.46} theme={theme} /></View></View>)}
      {pointer.place !== undefined && pointer.preview && <View testID="shown" style={{ position: 'absolute', left: at(pointer.place).x, top: at(pointer.place).y, width: side, height: side, alignItems: 'center', justifyContent: 'center' }}><Piece mood="calm" size={side * 0.94} still /></View>}
    </View>
  );
}

type CellProps = {
  index: number; letter: string; board: BoardShape; cell: number; theme: Theme; mood: PieceMood; just: boolean; /** What a hint points at here. */ asked?: 'out' | 'place' | 'fix'; won: boolean; party: boolean; tells: boolean; still: boolean; locked: boolean;
  onNote(cells: readonly number[], on: boolean): void; onPlace(cell: number): void;
};

const Cell = memo(function Cell({ index, letter, board, cell, theme, mood, just, asked, won, party, tells, still, locked, onNote, onPlace }: CellProps) {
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
      {theme.board.busy && (letter === 'n' || isPiece(letter)) && <View pointerEvents="none" style={{ position: 'absolute', width: cell * 0.84, height: cell * 0.84, borderRadius: cell * 0.16, backgroundColor: region.fill }} />}
      {letter === 'n' && (
        <Animated.View entering={arriving} exiting={leaving} pointerEvents="none"><Cross size={cell * 0.6} theme={theme} /></Animated.View>
      )}
      {letter === 'w' && <WrongTry size={cell} theme={theme} fresh={just && !still} />}
      {isPiece(letter) && (
        <Animated.View entering={just ? undefined : arriving} exiting={leaving} pointerEvents="none">
          <Hop times={still ? 0 : won ? hop.times : party ? 1 : 0} order={row + col} wait={won && tells ? story.ember + story.flight : hop.wait}><Land on={just && !still} much={tells ? 0.5 : 1}><Acting on={tells && just && !still}>{(act) => <Piece mood={act ?? feels} size={cell * 0.94} still={still} />}</Acting></Land></Hop>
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

/** Large and light, with a dark edge so it stands out on white as well as on blue. */
const Cross = ({ size, theme: { colours } }: { size: number; theme: Theme }) => (
  <Svg width={size} height={size} viewBox="0 0 20 20">
    <Path d="M4 4L16 16M16 4L4 16" stroke={colours.crossEdge} strokeOpacity={0.9} strokeWidth={6.2} strokeLinecap="round" />
    <Path d="M4 4L16 16M16 4L4 16" stroke={colours.cross} strokeWidth={3} strokeLinecap="round" />
  </Svg>
);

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
      {face
        ? <Piece mood="wrong" size={size * 0.94} />
        : <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: colours.key, alignItems: 'center', justifyContent: 'center' }}><Svg width={size * 0.44} height={size * 0.44} viewBox="0 0 20 20"><Path d="M4 4L16 16M16 4L4 16" stroke={colours.wrong} strokeWidth={3.8} strokeLinecap="round" /></Svg></View>}
      {/* Which one it was, when the piece it clashed with looks shocked too. */}
      {face && <View style={{ position: 'absolute', inset: -size * 0.05, borderRadius: size * 0.22, borderWidth: 3, borderColor: colours.wrong }} />}
    </Animated.View>
  );
}

const { hop, drop, story } = motion;
const PLAY: readonly (readonly [at: number, act: PieceMood | null])[] = [[story.land, 'landed'], [story.land + 120, 'happy'], [story.inhale, 'inhale'], [story.ember - 30, 'exhale'], [story.ember + story.face, null]];

/** The faces of a success, one after another. It goes on to the end whatever happens on the rest of the board. */
function Acting({ on, children }: { on: boolean; children: (act: PieceMood | null) => ReactNode }) {
  const [acts] = useState(on);
  const [act, setAct] = useState<PieceMood | null>(null);
  useEffect(() => {
    if (!acts) return;
    const timers = PLAY.map(([after, next]) => setTimeout(() => setAct(next), after));
    return () => timers.forEach(clearTimeout);
  }, [acts]);
  return children(act);
}

/** A placed piece falls the last little way and gives when it lands, so it has weight. */
function Land({ on, much, children }: { on: boolean; /** Less where its picture is squashed already. */ much: number; children: ReactNode }) {
  const [up, give] = [useSharedValue(on ? 1 : 0), useSharedValue(0)];
  useEffect(() => {
    if (!on) return;
    up.value = withTiming(0, { duration: drop.fall, easing: Easing.in(Easing.quad) });
    give.value = withSequence(withTiming(-0.12, { duration: drop.fall }), withTiming(0.22 * much, { duration: drop.squash }), withTiming(-0.1, { duration: drop.back }), withTiming(0.05, { duration: drop.back }), withTiming(0, { duration: drop.back }));
  }, [on, much, up, give]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -26 }, { scaleX: 1 + give.value }, { scaleY: 1 - give.value }] }));
  return <Animated.View style={[{ transformOrigin: '50% 95%' }, style]}>{children}</Animated.View>;
}

/** One after another, every piece jumps: when the board is done, and once in the middle of a long run. */
function Hop({ times, order, wait, children }: { times: number; order: number; wait: number; children: ReactNode }) {
  const up = useSharedValue(0);
  useEffect(() => {
    if (times) up.value = withDelay(wait + order * hop.step, withRepeat(withSequence(withTiming(1, { duration: hop.up, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: hop.down, easing: Easing.in(Easing.quad) })), times));
  }, [times, order, wait, up]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -9 }, { scaleY: 1 + up.value * 0.05 }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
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
