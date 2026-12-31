import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Gesture, PointerType } from 'react-native-gesture-handler';
import { colOf, rowOf } from '../../engine/board';
import { cellAt } from './cell-at';
import type { Spot } from './two-taps';

export type Drag = { readonly cells: readonly number[]; readonly on: boolean };

type Board = {
  readonly size: number;
  /** Width of a cell in points. */
  readonly cell: number;
  readonly cells: string;
  readonly locked: boolean;
  /** `down` is when the finger came down. */
  onTap(cell: number, at: Spot, down: number): void;
  onNote(cells: readonly number[], on: boolean): void;
  /** The finger slid over one more cell. */
  onPass(): void;
  /** A square that is crossed out already, though the cross can't be seen yet. */
  unseen?(cell: number): boolean;
  /** A finger is on the board. */
  onTouch?(): void;
  /** A drag may start anywhere, and always crosses out. */
  readonly anywhere?: boolean;
};

/** How far a finger may roll and still be a tap. */
const rollOf = (cell: number) => Math.min(18, Math.max(12, cell * 0.4));

/**
 * A finger that stays put is a tap. One that travels further than a roll notes every cell on its way.
 *
 * These are two gestures on purpose. On a phone a drag gesture never starts under a still finger, so it can't
 * report a tap, however short its distance is set. There is no difference between phones and browsers in here,
 * and there should be none: browser tests would stop covering what a phone does.
 */
export function useBoardTouch(board: Board) {
  const { cell, locked } = board;
  const [drag, setDrag] = useState<Drag | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  // The gesture outlives a change of cells, so it is never swapped between the two taps of a double tap.
  const now = useRef(board);
  useLayoutEffect(() => { now.current = board; });

  const gesture = useMemo(() => {
    const finger = followFinger(() => now.current, setDrag, setPressed);

    const tap = Gesture.Tap()
      .enabled(!locked)
      .maxDistance(rollOf(cell))
      // A small child may press for a while. That is still a tap.
      .maxDuration(10_000)
      .runOnJS(true)
      .onTouchesDown(finger.count)
      .onBegin(finger.down)
      .onEnd(finger.tapped);

    const pan = Gesture.Pan()
      .enabled(!locked)
      .minDistance(rollOf(cell))
      .maxPointers(1)
      .runOnJS(true)
      .onTouchesDown(finger.count)
      .onBegin(finger.down)
      .onStart(finger.dragged)
      .onUpdate(finger.moved)
      .onFinalize(finger.lifted);

    return Gesture.Race(pan, tap);
  }, [cell, locked]);

  return { gesture, drag, pressed };
}

/**
 * What the board remembers about one touch, from finger down to finger up.
 *
 * It stands apart from the gestures because the build hands every function written inside a gesture its own copy
 * of the variables around it. One written there would never see what another had noted.
 */
function followFinger(board: () => Board, show: (drag: Drag | null) => void, press: (cell: number | null) => void) {
  let from: Spot = { x: 0, y: 0 };
  let since = 0;
  let fingers = 1;
  // A browser makes a tap in the first square out of a key. Every square answers to its own keys already.
  let key = false;
  // The finger came down on a cross that couldn't be seen yet.
  let blind = false;
  let stroke: { cells: Set<number>; on: boolean; last: number } | null = null;

  const under = ({ x, y }: Spot) => cellAt(board().size, board().cell, x, y);

  const moved = (at: Spot) => {
    board().onTouch?.();
    const here = under(at);
    if (!stroke || here === null) return;
    const before = stroke.cells.size;
    for (const c of between(board().size, stroke.last, here)) stroke.cells.add(c);
    stroke.last = here;
    if (stroke.cells.size === before && before > 1) return;
    board().onPass();
    show({ cells: [...stroke.cells], on: stroke.on });
  };

  return {
    moved,
    count: ({ numberOfTouches }: { numberOfTouches: number }) => {
      fingers = numberOfTouches;
      if (fingers > 1) press(null);
    },
    down: ({ x, y, pointerType }: Spot & { pointerType?: PointerType }) => {
      key = pointerType === PointerType.KEY;
      if (key) return;
      from = { x, y };
      since = Date.now();
      const first = under(from);
      blind = first !== null && !!board().unseen?.(first);
      board().onTouch?.();
      press(under(from));
    },
    tapped: (_: unknown, finished: boolean) => {
      const hit = under(from);
      if (!key && !blind && finished && fingers === 1 && hit !== null) board().onTap(hit, from, since);
    },
    dragged: (at: Spot) => {
      press(null);
      const first = under(from);
      // A drag that starts on a piece or a wrong try does nothing.
      if (first === null || blind || (!board().anywhere && !'.n'.includes(board().cells[first]))) return;
      stroke = { cells: new Set([first]), on: board().anywhere || board().cells[first] === '.', last: first };
      moved(at);
    },
    lifted: (_: unknown, finished: boolean) => {
      board().onTouch?.();
      const done = stroke;
      stroke = null;
      show(null);
      press(null);
      if (done && finished && fingers === 1) board().onNote([...done.cells], done.on);
    },
  };
}

/** The cells a quick finger jumped over, and the one it reached. */
function between(size: number, from: number, to: number): number[] {
  const [r0, c0, r1, c1] = [rowOf(size, from), colOf(size, from), rowOf(size, to), colOf(size, to)];
  const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
  return Array.from({ length: steps }, (_, i) => Math.round(r0 + ((r1 - r0) * (i + 1)) / steps) * size + Math.round(c0 + ((c1 - c0) * (i + 1)) / steps));
}
