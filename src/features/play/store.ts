import { z } from 'zod';
import { create } from 'zustand';
import { dailyBoard, levelBoard } from '../../content/boards';
import { pack, unpack } from '../../content/pack';
import * as game from '../../engine/session';
import { forget, load, save } from '../../lib/storage';
import type { Spot } from './useBoardTouch';
import { useProgress } from '../progress';

export type Slot = { readonly kind: 'level'; readonly n: number } | { readonly kind: 'day'; readonly date: string };
/** Where a board is kept. The newest level has its own place, so playing an old one again never loses it. */
const placeOf = (slot: Slot) => (slot.kind === 'day' ? `play.v1.day.${slot.date}` : slot.n === useProgress.getState().level ? 'play.v1.level' : 'play.v1.again');
export const keyOf = (slot: Slot) => (slot.kind === 'level' ? `${slot.n}` : slot.date);

const Snapshot = z.object({ cells: z.string(), lives: z.number(), run: z.number(), bestRun: z.number(), score: z.number() });
const Saved = Snapshot.extend({
  level: z.number(),
  board: z.string(),
  past: z.array(Snapshot),
  future: z.array(Snapshot),
  helps: z.object({ hint: z.number(), ruleOut: z.number(), placeOne: z.number() }),
  slips: z.number().default(0),
  seconds: z.number(),
  placed: z.array(z.number()).default([]),
});

/** Two taps place a piece when the second finger comes down this soon after the first went up. How long either stays down doesn't count, as on the phones themselves. */
export const DOUBLE_TAP = 320;
/** A second tap that slips over the edge into the next cell still belongs to the first. Two cells tapped on purpose are further apart. */
const near = (a?: Spot, b?: Spot) => !!a && !!b && Math.hypot(a.x - b.x, a.y - b.y) < 14;

type Play = {
  slot: Slot | null;
  session: game.Session | null;
  hint: game.Hint | null;
  seconds: number;
  /** When each piece the player found went down, in seconds. */
  placed: readonly number[];
  open(slot: Slot, largest: number): Promise<void>;
  tap(cell: number, spot?: Spot, down?: number, up?: number): void;
  place(cell: number): void;
  note(cells: readonly number[], on: boolean): void;
  undo(): void;
  redo(): void;
  askHint(): void;
  takeHint(): void;
  closeHint(): void;
  ruleOut(): void;
  placeOne(): void;
  goOn(): void;
  restart(): void;
  tick(): void;
};

export const usePlay = create<Play>((set, get) => {
  let lastTap: { cell: number; spot?: Spot; at: number; before: game.Session } | null = null;

  const move = (change: (s: game.Session) => game.Session) => {
    const { session, slot, seconds, placed: before } = get();
    if (!session || !slot) return;
    const next = change(session);
    if (next === session) return;
    // An undone piece takes its time back with it.
    const found = game.piecesOf(next).length - next.board.givens.length;
    const placed = [...before.slice(0, found), ...Array.from({ length: Math.max(0, found - before.length) }, () => seconds)];
    set({ session: next, hint: null, placed });
    if (next.status === 'won') return finish(slot, next, seconds);
    if (next.event.kind === 'restart' && session.status === 'outOfLives') useProgress.getState().loseStreak();
    keep();
  };
  const keep = () => {
    const { session: s, slot, seconds, placed } = get();
    if (!s || !slot || s.status === 'won') return;
    const { cells, lives, run, bestRun, score, past, future, helps, slips } = s;
    void save(placeOf(slot), { cells, lives, run, bestRun, score, past, future, helps, slips, board: pack(s.board), level: slot.kind === 'level' ? slot.n : 0, seconds, placed });
  };
  const options = () => ({ noteAround: useProgress.getState().settings.noteAround });

  return {
    slot: null,
    session: null,
    hint: null,
    seconds: 0,
    placed: [],
    open: async (slot, largest) => {
      lastTap = null;
      set({ slot, session: null, hint: null, seconds: 0, placed: [] });
      const saved = await load(placeOf(slot), Saved);
      const board = slot.kind === 'level' ? levelBoard(slot.n, largest) : dailyBoard(slot.date);
      if (get().slot !== slot || !board) return;
      if (saved && saved.board === pack(board) && saved.cells.length === board.size ** 2 && saved.level === (slot.kind === 'level' ? slot.n : 0)) {
        const { board: line, seconds, placed, level: _level, ...rest } = saved;
        set({ session: { ...rest, board: unpack(line), status: rest.lives > 0 ? 'playing' : 'outOfLives', event: { kind: 'start' }, turn: 0 }, seconds, placed });
      } else set({ session: game.start(board) });
    },
    tap: (cell, spot, down = Date.now(), up = Date.now()) => {
      const { session, hint } = get();
      if (!session) return;
      // While a hint has the screen, a tap on the board only puts it away. It can still be the first of two.
      if (hint) {
        lastTap = { cell, spot, at: up, before: session };
        return set({ hint: null });
      }
      if (lastTap && down - lastTap.at < DOUBLE_TAP && (lastTap.cell === cell || near(lastTap.spot, spot))) {
        // The first tap already noted the cell. Take that back, so the two taps are one act.
        const { before, cell: meant } = lastTap;
        lastTap = null;
        return move(() => ({ ...game.place(before, meant, options()), turn: session.turn + 1 }));
      }
      lastTap = { cell, spot, at: up, before: session };
      move((s) => game.note(s, [cell], s.cells[cell] === '.'));
    },
    place: (cell) => move((s) => game.place(s, cell, options())),
    note: (cells, on) => { lastTap = null; if (get().hint) return set({ hint: null }); move((s) => game.note(s, cells, on)); },
    undo: () => move(game.undo),
    redo: () => move(game.redo),
    askHint: () => {
      const { session, hint } = get();
      const found = session && !hint && game.findHint(session);
      if (found) set({ hint: found, session: game.countHint(session) });
    },
    takeHint: () => { const { hint } = get(); if (hint) move((s) => game.takeHint(s, hint)); },
    closeHint: () => set({ hint: null }),
    ruleOut: () => move((s) => game.ruleOutAFew(s)),
    placeOne: () => move((s) => game.placeOne(s, options())),
    goOn: () => move(game.goOn),
    restart: () => move(game.restart),
    tick: () => {
      if (get().session?.status !== 'playing') return;
      set({ seconds: get().seconds + 1 });
      if (get().seconds % 10 === 0) keep();
    },
  };

  function finish(slot: Slot, s: game.Session, seconds: number) {
    void forget(placeOf(slot));
    if (slot.kind === 'level') useProgress.getState().finishLevel(slot.n, s.score);
    else useProgress.getState().finishDay(slot.date, { seconds, helps: s.helps.hint + s.helps.ruleOut + s.helps.placeOne, placed: [...get().placed] });
  }
});
