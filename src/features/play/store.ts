import { z } from 'zod';
import { create } from 'zustand';
import { dailyBoard, levelBoard, today } from '../../content/boards';
import { pack, unpack } from '../../content/pack';
import type { Prize } from '../../content/prizes';
import * as game from '../../engine/session';
import { forget, load, save } from '../../lib/storage';
import { me, usePlayers } from '../players/store';
import { gained } from '../prizes/earned';
import { deedsNow, own, useProgress } from '../progress';
import { SLOW_DOUBLE_TAP, type Spot, twoTaps } from './two-taps';

export type Slot = { readonly kind: 'level'; readonly n: number } | { readonly kind: 'day'; readonly date: string };
/** The level the player is on, not an old one again. */
export const isNext = (slot: Slot) => slot.kind === 'level' && slot.n === useProgress.getState().level;
/** Where a board is kept. The newest level has its own place, so playing an old one again never loses it. */
const placeOf = (slot: Slot) => own(slot.kind === 'day' ? `play.v1.day.${slot.date}` : isNext(slot) ? 'play.v1.level' : 'play.v1.again');
export const keyOf = (slot: Slot) => (slot.kind === 'level' ? `${slot.n}` : slot.date);

const Snapshot = z.object({ cells: z.string(), lives: z.number().int().min(0).max(game.LIVES), run: z.number(), bestRun: z.number(), score: z.number() });
const Saved = Snapshot.extend({
  level: z.number(),
  board: z.string(),
  past: z.array(Snapshot),
  future: z.array(Snapshot),
  helps: z.object({ hint: z.number(), ruleOut: z.number(), placeOne: z.number() }),
  slips: z.number().default(0),
  from: z.number().default(0),
  again: z.number().default(0),
  seconds: z.number(),
});

/** What finishing a board brought, besides the points. */
export type Gains = { readonly prizes: readonly Prize[]; readonly contest: { readonly lives: number; readonly times: number } | null; /** The points of a contest that ran out while this board was played. */ readonly ended: number | null };
const NOTHING: Gains = { prizes: [], contest: null, ended: null };

type Play = {
  slot: Slot | null;
  session: game.Session | null;
  hint: game.Hint | null;
  seconds: number;
  gains: Gains;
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
  const taps = twoTaps<game.Session>();

  const move = (change: (s: game.Session) => game.Session) => {
    const { session, slot, seconds } = get();
    if (!session || !slot) return;
    const next = change(session);
    if (next === session) return;
    set({ session: next, hint: null });
    if (next.status === 'won') return finish(slot, next, seconds);
    if (next.event.kind === 'restart' && session.status === 'outOfLives') useProgress.getState().loseStreak();
    if ((next.event.kind === 'restart' || next.event.kind === 'goOn') && isNext(slot)) usePlayers.getState().lowerContest(Date.now());
    keep();
  };
  const keep = () => {
    const { session: s, slot, seconds } = get();
    if (!s || !slot || s.status === 'won') return;
    const { cells, lives, run, bestRun, score, past, future, helps, slips, from, again } = s;
    void save(placeOf(slot), { cells, lives, run, bestRun, score, past, future, helps, slips, from, again, board: pack(s.board), level: slot.kind === 'level' ? slot.n : 0, seconds });
  };
  const options = () => ({ noteAround: useProgress.getState().settings.noteAround });

  return {
    slot: null,
    session: null,
    hint: null,
    seconds: 0,
    gains: NOTHING,
    open: async (slot, largest) => {
      taps.forget();
      set({ slot, session: null, hint: null, seconds: 0, gains: NOTHING });
      const saved = await load(placeOf(slot), Saved);
      const board = slot.kind === 'level' ? levelBoard(slot.n, largest) : dailyBoard(slot.date);
      if (get().slot !== slot || !board) return;
      if (saved && saved.board === pack(board) && saved.cells.length === board.size ** 2 && saved.level === (slot.kind === 'level' ? slot.n : 0)) {
        const { board: line, seconds, level: _level, ...rest } = saved;
        set({ session: { ...rest, board: unpack(line), status: rest.lives > 0 ? 'playing' : 'outOfLives', event: { kind: 'start' }, turn: 0 }, seconds });
      } else set({ session: game.start(board, isNext(slot) ? useProgress.getState().run : 0) });
    },
    tap: (cell, spot, down = Date.now(), up = Date.now()) => {
      const { session, hint } = get();
      if (!session) return;
      // While a hint has the screen, a tap on the board only puts it away. It can still be the first of two.
      if (hint) {
        taps.first(cell, spot, up, session);
        return set({ hint: null });
      }
      const first = taps.second(cell, spot, down, useProgress.getState().settings.slowTaps ? SLOW_DOUBLE_TAP : undefined);
      // The first tap already noted the cell. Take that back, so the two taps are one act.
      if (first) return move(() => ({ ...game.place(first.before, first.cell, options()), turn: session.turn + 1 }));
      taps.first(cell, spot, up, session);
      move((s) => game.note(s, [cell], s.cells[cell] === '.'));
    },
    place: (cell) => move((s) => game.place(s, cell, options())),
    note: (cells, on) => { taps.forget(); if (get().hint) return set({ hint: null }); move((s) => game.note(s, cells, on)); },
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
    const before = deedsNow();
    const running = isNext(slot) ? me(usePlayers.getState()).contest : null;
    const contest = running && usePlayers.getState().wonLevel(s.lives, Date.now());
    // Its time ran out along the way. It is over now, so this is said once.
    if (running && !contest) usePlayers.getState().settleContest(Date.now());
    useProgress.getState().playedOn(today());
    if (slot.kind === 'level') useProgress.getState().finishLevel(slot.n, s);
    else useProgress.getState().finishDay(slot.date, { seconds, helps: s.helps.hint + s.helps.ruleOut + s.helps.placeOne });
    set({ gains: { prizes: gained(before, deedsNow()), contest, ended: running && !contest ? running.points : null } });
  }
});

// A board belongs to the player who opened it.
usePlayers.subscribe((is, was) => { if (is.now !== was.now) usePlay.setState({ slot: null, session: null, hint: null }); });
