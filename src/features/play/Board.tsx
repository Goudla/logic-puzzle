import { memo, useMemo, useRef, useState } from 'react';
import { type AccessibilityActionEvent, Platform, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { type Board as BoardShape, colOf, rowOf } from '../../engine/board';
import { type GameEvent, isNoted, isPiece } from '../../engine/session';
import { type PieceMood, type Theme, useTheme } from '../../theme';
import { patternPaths } from '../../theme/patterns';
import { cellAt, regionLines } from './outline';

export type Pointer = { readonly look: readonly number[]; readonly out: readonly number[]; readonly place?: number };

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
  onTap(cell: number): void;
  onPlace(cell: number): void;
  onNote(cells: readonly number[], on: boolean): void;
};

const web = Platform.OS === 'web';

export function Board({ board, cells, width, event, pointer, patterns, still, won, locked, onTap, onPlace, onNote }: Props) {
  const theme = useTheme();
  const cell = width / board.size;
  const [drag, setDrag] = useState<{ cells: readonly number[]; on: boolean } | null>(null);
  const stroke = useRef<{ first: number; cells: Set<number>; on: boolean; last: number } | null>(null);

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
        stroke.current = first === null ? null : { first, cells: new Set([first]), on: cells[first] === '.', last: first };
      })
      .onUpdate(({ x, y }) => {
        const s = stroke.current;
        const now = at(x, y);
        if (!s || now === null || now === s.last) return;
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
        if (s.cells.size === 1) { if (finished || web) onTap(s.first); }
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
            just={'cells' in event && event.cells.includes(i)} onTap={onTap} onPlace={onPlace} locked={locked} />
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
  const { corner, edge, line, wobble } = theme.board;
  const inside = Array.from({ length: size - 1 }, (_, i) => `M${(i + 1) * cell} 0V${width}M0 ${(i + 1) * cell}H${width}`).join('');
  return (
    <Svg width={width} height={width} style={{ position: 'absolute', overflow: 'hidden', borderRadius: corner }}>
      {regions.map((r, i) => (
        <G key={i} x={colOf(size, i) * cell} y={rowOf(size, i) * cell}>
          <Rect width={cell + 0.5} height={cell + 0.5} fill={theme.regions[r].fill} />
          {patterns && <Path d={patternPaths[theme.regions[r].pattern]} transform={`scale(${cell / 40})`} stroke={theme.regions[r].ink} strokeOpacity={0.16} strokeWidth={theme.regions[r].pattern === 'dots' ? 4 : 1.6} strokeLinecap="round" fill="none" />}
        </G>
      ))}
      <Path d={inside} stroke={theme.colours.ink} strokeOpacity={0.22} strokeWidth={line} />
      <Path d={regionLines(board, cell, wobble)} stroke={theme.colours.ink} strokeWidth={edge} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Rect x={edge / 2} y={edge / 2} width={width - edge} height={width - edge} rx={Math.max(0, corner - edge / 2)} stroke={theme.colours.ink} strokeWidth={edge} fill="none" />
    </Svg>
  );
});

function Pointing({ pointer, size, width, theme }: { pointer: Pointer; size: number; width: number; theme: Theme }) {
  const cell = width / size;
  const box = (i: number, inset: number) => ({ x: colOf(size, i) * cell + inset, y: rowOf(size, i) * cell + inset, width: cell - inset * 2, height: cell - inset * 2, rx: cell * 0.16 });
  return (
    <Svg width={width} height={width} style={{ position: 'absolute' }}>
      {pointer.look.map((i) => <Rect key={`l${i}`} {...box(i, 3.5)} fill={theme.colours.page} fillOpacity={0.55} stroke={theme.colours.point} strokeWidth={3} />)}
      {pointer.out.map((i) => <Rect key={`o${i}`} {...box(i, 3.5)} fill="none" stroke={theme.colours.wrong} strokeWidth={3} strokeDasharray="5 5" />)}
    </Svg>
  );
}

type CellProps = {
  index: number; letter: string; board: BoardShape; cell: number; theme: Theme; mood: PieceMood; just: boolean; still: boolean; locked: boolean;
  onTap(cell: number): void; onPlace(cell: number): void;
};

const Cell = memo(function Cell({ index, letter, board, cell, theme, mood, just, still, locked, onTap, onPlace }: CellProps) {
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
      {isNoted(letter) && (
        <Animated.View key={letter} entering={arriving} exiting={leaving} pointerEvents="none">
          <Svg width={cell * 0.44} height={cell * 0.44} viewBox="0 0 20 20">
            <Path d="M4 4L16 16M16 4L4 16" stroke={letter === 'w' ? theme.colours.wrong : region.ink} strokeOpacity={letter === 'w' ? 1 : 0.72} strokeWidth={letter === 'w' ? 4.6 : 3} strokeLinecap="round" />
          </Svg>
        </Animated.View>
      )}
      {isPiece(letter) && (
        <Animated.View entering={arriving} exiting={leaving} pointerEvents="none">
          <Piece mood={mood} size={cell * 0.9} />
        </Animated.View>
      )}
    </View>
  );
});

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
