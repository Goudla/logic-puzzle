import { type ReactNode, memo, useEffect, useState } from 'react';
import { type AccessibilityActionEvent, Platform, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, ZoomIn, ZoomOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';
import { type Board as BoardShape, colOf, rowOf } from '../../engine/board';
import { type GameEvent, isPiece } from '../../engine/session';
import { type PieceMood, type Theme, useTheme } from '../../theme';
import { patternPaths } from '../../theme/patterns';
import { motion } from '../../ui/motion';
import { type Spot, useBoardTouch } from './useBoardTouch';

/** `lit` stays bright, `look` gets a ring, `gone` can't be used any more, `out` is about to be crossed out and `place` to get a piece. */
export type Pointer = { readonly lit: readonly number[]; readonly look: readonly number[]; readonly out: readonly number[]; readonly gone: readonly number[]; readonly place?: number };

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
  onPass(): void;
};

const web = Platform.OS === 'web';

export function Board({ board, cells, width, event, pointer, patterns, still, won, locked, onTap, onPlace, onNote, onPass }: Props) {
  const theme = useTheme();
  const cell = width / board.size;
  const { gesture, drag, pressed } = useBoardTouch({ size: board.size, cell, cells, locked, onTap, onNote, onPass });

  const letterOf = (i: number) => (drag?.cells.includes(i) && cells[i] === (drag.on ? '.' : 'n') ? (drag.on ? 'n' : '.') : cells[i]);

  return (
    <GestureDetector gesture={gesture}>
      <View testID="board" style={{ width, height: width }} accessibilityRole="none">
        <Ground board={board} width={width} theme={theme} patterns={patterns} />
        {pressed !== null && '.n'.includes(cells[pressed]) && <Pressed index={pressed} size={board.size} cell={cell} theme={theme} />}
        {[...cells].map((_, i) => (
          <Cell key={i} index={i} letter={letterOf(i)} board={board} cell={cell} theme={theme} mood={moodOf(i, cells, event, won)} still={still}
            just={'cells' in event && event.cells.includes(i)} onTap={onTap} onPlace={onPlace} locked={locked} won={won} />
        ))}
        {pointer && <Pointing pointer={pointer} size={board.size} width={width} theme={theme} />}
      </View>
    </GestureDetector>
  );
}

const moodOf = (i: number, cells: string, event: GameEvent, won: boolean): PieceMood =>
  won || (event.kind === 'right' && event.cells.includes(i)) ? 'happy' : cells[i] === 'w' ? 'wrong' : 'calm';

/** Everything that stays the same for a whole board, drawn once: one rounded square for each cell, in its region's colour. */
const Ground = memo(function Ground({ board, width, theme, patterns }: { board: BoardShape; width: number; theme: Theme; patterns: boolean }) {
  const { size, regions } = board;
  const cell = width / size;
  const { gap, round } = theme.board;
  const side = cell - gap;
  return (
    <Svg width={width} height={width} style={{ position: 'absolute' }}>
      {regions.map((r, i) => <Rect key={i} x={colOf(size, i) * cell + gap / 2} y={rowOf(size, i) * cell + gap / 2} width={side} height={side} rx={side * round} fill={theme.regions[r].fill} />)}
      {patterns && regions.map((r, i) => {
        const { pattern, ink } = theme.regions[r];
        return <Path key={`p${i}`} d={patternPaths[pattern]} transform={`translate(${colOf(size, i) * cell + gap / 2 + side * 0.06} ${rowOf(size, i) * cell + gap / 2 + side * 0.06}) scale(${(side * 0.88) / 40})`} stroke={ink} strokeOpacity={0.17} strokeWidth={pattern === 'dots' ? 4 : 1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      })}
    </Svg>
  );
});

/** The square under the finger answers at once, before it is known whether this is a tap or a drag. */
const Pressed = ({ index, size, cell, theme }: { index: number; size: number; cell: number; theme: Theme }) => {
  const { gap, round } = theme.board;
  return <View pointerEvents="none" testID="pressed" style={{ position: 'absolute', left: colOf(size, index) * cell + gap / 2, top: rowOf(size, index) * cell + gap / 2, width: cell - gap, height: cell - gap, borderRadius: (cell - gap) * round, backgroundColor: theme.colours.tray, opacity: 0.2 }} />;
};

/** A hint turns the lights down on everything it isn't about, and shows in place what it would add. */
function Pointing({ pointer, size, width, theme }: { pointer: Pointer; size: number; width: number; theme: Theme }) {
  const cell = width / size;
  const { colours, Piece, board: { gap, round } } = theme;
  const side = cell - gap;
  const at = (i: number) => ({ x: colOf(size, i) * cell + gap / 2, y: rowOf(size, i) * cell + gap / 2 });
  const all = Array.from({ length: size * size }, (_, i) => i);
  const ring = (i: number, inside: number) => ({ x: at(i).x + inside, y: at(i).y + inside, width: side - inside * 2, height: side - inside * 2, rx: side * round, fill: 'none' });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width, height: width }}>
      <Svg width={width} height={width}>
        {/* Bright squares first, so that the marks they had show again above the dimmed ones. */}
        {all.filter((i) => !pointer.lit.includes(i)).map((i) => <Rect key={`d${i}`} {...at(i)} width={side} height={side} rx={side * round} fill={colours.tray} fillOpacity={0.62} />)}
        {pointer.look.map((i) => <Rect key={`l${i}`} {...ring(i, 1.5)} stroke={colours.tray} strokeWidth={6} />)}
        {pointer.look.map((i) => <Rect key={`m${i}`} {...ring(i, 1.5)} stroke={colours.point} strokeWidth={3} />)}
        {pointer.out.map((i) => <Rect key={`o${i}`} {...ring(i, 2)} stroke={colours.tray} strokeWidth={2.4} strokeDasharray="5 4" />)}
      </Svg>
      {pointer.out.map((i) => <View key={i} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, alignItems: 'center', justifyContent: 'center', opacity: 0.8 }}><Cross size={side * 0.62} theme={theme} /></View>)}
      {pointer.gone.map((i) => <View key={i} style={{ position: 'absolute', left: at(i).x, top: at(i).y, width: side, height: side, borderRadius: side * round, backgroundColor: colours.tray, alignItems: 'center', justifyContent: 'center', opacity: 0.42 }}><Cross size={side * 0.5} theme={theme} /></View>)}
      {pointer.place !== undefined && <View testID="shown" style={{ position: 'absolute', left: at(pointer.place).x, top: at(pointer.place).y, width: side, height: side, alignItems: 'center', justifyContent: 'center', opacity: 0.72 }}><Piece mood="calm" size={side * 0.94} still /></View>}
    </View>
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
  const arriving = still ? undefined : ZoomIn.springify().damping(just ? motion.land.livelyDamping : motion.land.damping).stiffness(motion.land.stiffness).reduceMotion(ReduceMotion.System);
  const leaving = still ? undefined : ZoomOut.duration(motion.leave).reduceMotion(ReduceMotion.System);
  const act = ({ nativeEvent }: AccessibilityActionEvent) => (nativeEvent.actionName === 'place' ? onPlace(index) : onTap(index));
  const { Piece } = theme;
  return (
    <View
      testID={`cell-${index}`} accessible accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: locked }}
      accessibilityActions={[{ name: 'activate', label: 'Cross out' }, { name: 'place', label: `Place a ${theme.words.piece.one}` }]} onAccessibilityAction={act} onAccessibilityTap={() => onTap(index)}
      {...(web ? keyboard(index, size, onTap, onPlace) : null)}
      style={{ position: 'absolute', left: col * cell, top: row * cell, width: cell, height: cell, alignItems: 'center', justifyContent: 'center' }}
    >
      {letter === 'n' && (
        <Animated.View entering={arriving} exiting={leaving} pointerEvents="none"><Cross size={cell * 0.6} theme={theme} /></Animated.View>
      )}
      {letter === 'w' && <WrongTry size={cell} theme={theme} fresh={just && !still} />}
      {isPiece(letter) && (
        <Animated.View entering={just ? undefined : arriving} exiting={leaving} pointerEvents="none">
          <Hop on={won && !still} order={row + col}><Land on={just && !still}><Piece mood={mood} size={cell * 0.94} still={still} /></Land></Hop>
        </Animated.View>
      )}
    </View>
  );
});

/** Large and light, with a dark edge so it stands out on white as well as on blue. */
const Cross = ({ size, theme: { colours } }: { size: number; theme: Theme }) => (
  <Svg width={size} height={size} viewBox="0 0 20 20">
    <Path d="M4 4L16 16M16 4L4 16" stroke={colours.tray} strokeOpacity={0.9} strokeWidth={6.2} strokeLinecap="round" />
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
        : <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: colours.onAction, alignItems: 'center', justifyContent: 'center' }}><Svg width={size * 0.44} height={size * 0.44} viewBox="0 0 20 20"><Path d="M4 4L16 16M16 4L4 16" stroke={colours.wrong} strokeWidth={3.8} strokeLinecap="round" /></Svg></View>}
    </Animated.View>
  );
}

const { hop, drop } = motion;

/** A placed piece falls the last little way and gives when it lands, so it has weight. */
function Land({ on, children }: { on: boolean; children: ReactNode }) {
  const [up, give] = [useSharedValue(on ? 1 : 0), useSharedValue(0)];
  useEffect(() => {
    if (!on) return;
    up.value = withTiming(0, { duration: drop.fall, easing: Easing.in(Easing.quad) });
    give.value = withSequence(withTiming(-0.12, { duration: drop.fall }), withTiming(0.22, { duration: drop.squash }), withTiming(-0.1, { duration: drop.back }), withTiming(0.05, { duration: drop.back }), withTiming(0, { duration: drop.back }));
  }, [on, up, give]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: up.value * -26 }, { scaleX: 1 + give.value }, { scaleY: 1 - give.value }] }));
  return <Animated.View style={[{ transformOrigin: '50% 95%' }, style]}>{children}</Animated.View>;
}

/** One after another, every piece jumps when the board is done. */
function Hop({ on, order, children }: { on: boolean; order: number; children: ReactNode }) {
  const up = useSharedValue(0);
  useEffect(() => {
    if (on) up.value = withDelay(hop.wait + order * hop.step, withRepeat(withSequence(withTiming(1, { duration: hop.up, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: hop.down, easing: Easing.in(Easing.quad) })), hop.times));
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
