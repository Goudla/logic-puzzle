import { type ReactNode, memo, useEffect, useMemo, useRef, useState } from 'react';
import { type AccessibilityActionEvent, Platform, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, ZoomIn, ZoomOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { type Board as BoardShape, colOf, rowOf } from '../../engine/board';
import { type GameEvent, isPiece } from '../../engine/session';
import { type PieceMood, type Theme, useTheme } from '../../theme';
import { patternPaths } from '../../theme/patterns';
import { regionBlobs } from './blobs';
import { cellAt, regionLines } from './outline';

/** `lit` stays bright, `look` gets a ring, `out` is about to be crossed out. */
export type Pointer = { readonly lit: readonly number[]; readonly look: readonly number[]; readonly out: readonly number[] };

export type Spot = { readonly x: number; readonly y: number };

type Props = {
  readonly board: BoardShape;
  readonly cells: string;
  readonly width: number;
  readonly event: GameEvent;
  readonly pointer: Pointer | null;
  readonly patterns: boolean;
  readonly still: boolean;
  readonly won: boolean;
  readonly locked: boolean;
  onTap(cell: number, at?: Spot): void;
  onPlace(cell: number): void;
  onNote(cells: readonly number[], on: boolean): void;
};

const web = Platform.OS === 'web';

export function Board({ board, cells, width, event, pointer, patterns, still, won, locked, onTap, onPlace, onNote }: Props) {
  const theme = useTheme();
  const cell = width / board.size;
  const [drag, setDrag] = useState<{ cells: readonly number[]; on: boolean } | null>(null);
  const stroke = useRef<{ from: Spot; first: number; cells: Set<number>; on: boolean; last: number } | null>(null);

  // Noting follows the finger, but only counts as one act when it lifts.
  const gesture = useMemo(() => {
    const at = (x: number, y: number) => cellAt(board.size, cell, x, y);
    return Gesture.Pan()
      .minDistance(0)
      .maxPointers(1)
      .enabled(!locked)
      .runOnJS(true)
      .onBegin(({ x, y }) => {
        const first = at(x, y);
        stroke.current = first === null ? null : { from: { x, y }, first, cells: new Set([first]), on: cells[first] === '.', last: first };
      })
      .onUpdate(({ x, y }) => {
        const s = stroke.current;
        const now = at(x, y);
        if (!s || now === null || now === s.last) return;
        // A finger rolls a little as it lifts. That is still a tap.
        if (s.cells.size === 1 && Math.hypot(x - s.from.x, y - s.from.y) < Math.max(12, cell * 0.4)) return;
        for (const c of between(board.size, s.last, now)) s.cells.add(c);
        s.last = now;
        // A drag that starts on a piece or a wrong try does nothing.
        if ('.n'.includes(cells[s.first])) setDrag({ cells: [...s.cells], on: s.on });
      })
      .onFinalize((_, finished) => {
        const s = stroke.current;
        stroke.current = null;
        setDrag(null);
        if (!s) return;
        if (s.cells.size === 1) { if (finished || web) onTap(s.first, s.from); }
        else if ('.n'.includes(cells[s.first])) onNote([...s.cells], s.on);
      });
  }, [board.size, cell, cells, locked, onNote, onTap]);

  const letterOf = (i: number) => (drag?.cells.includes(i) && cells[i] === (drag.on ? '.' : 'n') ? (drag.on ? 'n' : '.') : cells[i]);

  return (
    <GestureDetector gesture={gesture}>
      <View testID="board" style={{ width, height: width }} accessibilityRole="none">
        <Ground board={board} width={width} theme={theme} patterns={patterns} />
        {pointer && <Pointing pointer={pointer} size={board.size} width={width} theme={theme} />}
        {[...cells].map((_, i) => (
          <Cell key={i} index={i} letter={letterOf(i)} board={board} cell={cell} theme={theme} mood={moodOf(i, cells, event, won)} still={still}
            just={'cells' in event && event.cells.includes(i)} onTap={onTap} onPlace={onPlace} locked={locked} won={won} />
        ))}
      </View>
    </GestureDetector>
  );
}

const moodOf = (i: number, cells: string, event: GameEvent, won: boolean): PieceMood =>
  won || (event.kind === 'right' && event.cells.includes(i)) ? 'happy' : cells[i] === 'w' ? 'wrong' : 'calm';

/** Everything that stays the same for a whole board, drawn once. */
const Ground = memo(function Ground({ board, width, theme, patterns }: { board: BoardShape; width: number; theme: Theme; patterns: boolean }) {
  const { size, regions } = board;
  const cell = width / size;
  const { colours, board: look } = theme;
  const { corner, edge, style, round } = look;
  const blobs = style === 'blobs';
  // Lines between two cells of the same region. Between regions there is already a line or a gap.
  const trim = blobs ? edge * 1.6 : 0;
  const inside = regions.map((r, i) => {
    const [x, y] = [colOf(size, i) * cell, rowOf(size, i) * cell];
    const right = colOf(size, i) < size - 1 && regions[i + 1] === r ? `M${x + cell} ${y + trim}V${y + cell - trim}` : '';
    return right + (rowOf(size, i) < size - 1 && regions[i + size] === r ? `M${x + trim} ${y + cell}H${x + cell - trim}` : '');
  }).join('');
  return (
    <Svg width={width} height={width} style={{ position: 'absolute', overflow: 'hidden', borderRadius: blobs ? 0 : corner }}>
      {blobs
        ? regionBlobs(board, cell, edge, Math.min(round, cell * 0.3)).map((d, r) => <Path key={r} d={d} fill={theme.regions[r].fill} />)
        : regions.map((r, i) => <Rect key={i} x={colOf(size, i) * cell} y={rowOf(size, i) * cell} width={cell + 0.5} height={cell + 0.5} fill={theme.regions[r].fill} />)}
      {patterns && regions.map((r, i) => {
        const { pattern, ink } = theme.regions[r];
        return <Path key={`p${i}`} d={patternPaths[pattern]} transform={`translate(${colOf(size, i) * cell} ${rowOf(size, i) * cell}) scale(${cell / 40})`} stroke={ink} strokeOpacity={0.17} strokeWidth={pattern === 'dots' ? 4 : 1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      })}
      <Path d={inside} stroke={colours.tray} strokeOpacity={0.24} strokeWidth={1.2} strokeLinecap="round" />
      {!blobs && <Path d={regionLines(board, cell)} stroke={colours.tray} strokeWidth={edge} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      {!blobs && <Rect x={edge / 2} y={edge / 2} width={width - edge} height={width - edge} rx={Math.max(0, corner - edge / 2)} stroke={colours.tray} strokeWidth={edge} fill="none" />}
    </Svg>
  );
});

/** A hint turns the lights down on everything it isn't about. */
function Pointing({ pointer, size, width, theme }: { pointer: Pointer; size: number; width: number; theme: Theme }) {
  const cell = width / size;
  const { colours } = theme;
  const all = Array.from({ length: size * size }, (_, i) => i);
  const box = (i: number, by: number) => ({ x: colOf(size, i) * cell + by, y: rowOf(size, i) * cell + by, width: cell - by * 2, height: cell - by * 2 });
  return (
    <Svg width={width} height={width} style={{ position: 'absolute', overflow: 'hidden', borderRadius: theme.board.corner - 4 }} pointerEvents="none">
      {all.filter((i) => !pointer.lit.includes(i)).map((i) => <Rect key={`d${i}`} {...box(i, 0)} fill={colours.tray} fillOpacity={0.55} />)}
      {pointer.out.map((i) => (
        <G key={`o${i}`}>
          <Rect {...box(i, 3.5)} rx={cell * 0.18} fill="none" stroke={colours.tray} strokeWidth={2.2} strokeDasharray="4 4" />
          <Path d="M-1 -1L1 1M1 -1L-1 1" transform={`translate(${(colOf(size, i) + 0.5) * cell} ${(rowOf(size, i) + 0.5) * cell}) scale(${cell * 0.12})`} stroke={colours.tray} strokeOpacity={0.55} strokeWidth={0.55} strokeLinecap="round" />
        </G>
      ))}
      {pointer.look.map((i) => <Rect key={`l${i}`} {...box(i, 2.5)} rx={cell * 0.2} fill="none" stroke={colours.tray} strokeWidth={5.5} />)}
      {pointer.look.map((i) => <Rect key={`m${i}`} {...box(i, 2.5)} rx={cell * 0.2} fill="none" stroke={colours.point} strokeWidth={3} />)}
    </Svg>
  );
}

type CellProps = {
  index: number; letter: string; board: BoardShape; cell: number; theme: Theme; mood: PieceMood; just: boolean; won: boolean; still: boolean; locked: boolean;
  onTap(cell: number): void; onPlace(cell: number): void;
};

const Cell = memo(function Cell({ index, letter, board, cell, theme, mood, just, won, still, locked, onTap, onPlace }: CellProps) {
  const { size, regions } = board;
  const [row, col] = [rowOf(size, index), colOf(size, index)];
  const region = theme.regions[regions[index]];
  const state = isPiece(letter) ? theme.words.piece.one : letter === 'w' ? `crossed out, no ${theme.words.piece.one} here` : letter === 'n' ? 'crossed out' : 'empty';
  const label = `Row ${row + 1}, column ${col + 1}, ${region.name}, ${state}`;
  const arriving = still ? undefined : ZoomIn.springify().damping(just ? 11 : 18).stiffness(320).reduceMotion(ReduceMotion.System);
  const leaving = still ? undefined : ZoomOut.duration(110).reduceMotion(ReduceMotion.System);
  const act = ({ nativeEvent }: AccessibilityActionEvent) => (nativeEvent.actionName === 'place' ? onPlace(index) : onTap(index));
  const { Piece } = theme;
  return (
    <View
      testID={`cell-${index}`} accessible accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: locked }}
      accessibilityActions={[{ name: 'activate', label: 'Cross out' }, { name: 'place', label: `Place a ${theme.words.piece.one}` }]} onAccessibilityAction={act}
      {...(web ? keyboard(index, size, onTap, onPlace) : null)}
      style={{ position: 'absolute', left: col * cell, top: row * cell, width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}
    >
      {letter === 'n' && (
        <Animated.View entering={arriving} exiting={leaving} pointerEvents="none"><Cross size={cell * 0.4} colour={theme.colours.cross} /></Animated.View>
      )}
      {letter === 'w' && <WrongTry size={cell} theme={theme} fresh={just && !still} />}
      {isPiece(letter) && (
        <Animated.View entering={arriving} exiting={leaving} pointerEvents="none">
          <Hop on={won && !still} order={row + col}><Piece mood={mood} size={cell * 0.94} /></Hop>
        </Animated.View>
      )}
    </View>
  );
});

const Cross = ({ size, colour }: { size: number; colour: string }) => (
  <Svg width={size} height={size} viewBox="0 0 20 20"><Path d="M4 4L16 16M16 4L4 16" stroke={colour} strokeWidth={3.6} strokeLinecap="round" /></Svg>
);

/** The piece shows its face for a moment, shakes its head, and leaves a cross that stays. */
function WrongTry({ size, theme, fresh }: { size: number; theme: Theme; fresh: boolean }) {
  const { Piece, colours } = theme;
  const [arrived] = useState(fresh);
  const [face, setFace] = useState(fresh);
  const shake = useSharedValue(0);
  useEffect(() => {
    if (!arrived) return;
    shake.value = withSequence(...[-1, 1, -0.7, 0.7, 0].map((to) => withTiming(to, { duration: 70 })));
    const timer = setTimeout(() => setFace(false), 750);
    return () => clearTimeout(timer);
  }, [arrived, shake]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value * size * 0.1 }] }));
  return (
    <Animated.View pointerEvents="none" style={moving}>
      {face
        ? <Piece mood="wrong" size={size * 0.94} />
        : <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: colours.onAction, alignItems: 'center', justifyContent: 'center' }}><Cross size={size * 0.44} colour={colours.wrong} /></View>}
    </Animated.View>
  );
}

/** One after another, every piece jumps when the board is done. */
function Hop({ on, order, children }: { on: boolean; order: number; children: ReactNode }) {
  const up = useSharedValue(0);
  useEffect(() => {
    if (on) up.value = withDelay(180 + order * 45, withRepeat(withSequence(withTiming(1, { duration: 170, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 190, easing: Easing.in(Easing.quad) })), 3));
  }, [on, order, up]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -9 }, { scaleY: 1 + up.value * 0.05 }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Arrow keys move, space crosses out, enter places. */
function keyboard(index: number, size: number, onTap: (c: number) => void, onPlace: (c: number) => void): object {
  const steps: Record<string, number> = { ArrowUp: -size, ArrowDown: size, ArrowLeft: index % size ? -1 : 0, ArrowRight: index % size < size - 1 ? 1 : 0 };
  return {
    tabIndex: index === 0 ? 0 : -1,
    onKeyDown: (e: { key: string; preventDefault(): void }) => {
      if (e.key in steps) document.querySelector<HTMLElement>(`[data-testid="cell-${index + steps[e.key]}"]`)?.focus();
      else if (e.key === ' ') onTap(index);
      else if (e.key === 'Enter') onPlace(index);
      else return;
      e.preventDefault();
    },
  };
}

/** The cells a quick finger jumped over. */
function between(size: number, from: number, to: number): number[] {
  const [r0, c0, r1, c1] = [rowOf(size, from), colOf(size, from), rowOf(size, to), colOf(size, to)];
  const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
  return Array.from({ length: steps }, (_, i) => Math.round(r0 + ((r1 - r0) * (i + 1)) / steps) * size + Math.round(c0 + ((c1 - c0) * (i + 1)) / steps));
}
