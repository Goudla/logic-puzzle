import { z } from 'zod';
import { create } from 'zustand';
import { dailyBoard, levelBoard, today } from '../../content/boards';
import { pack, unpack } from '../../content/pack';
import type { Prize } from '../../content/prizes';
import { further } from '../../engine/level-path';
import * as game from '../../engine/session';
import { forget, load, save } from '../../lib/storage';
import { me, usePlayers } from '../players/store';
import { gained } from '../prizes/earned';
import { aheadOf, deedsNow, isReady, own, useProgress } from '../progress';
import { flawless } from './ending';
import { SLOW_DOUBLE_TAP, type Spot, twoTaps } from './two-taps';

export type Slot = { readonly kind: 'level'; readonly n: number } | { readonly kind: 'day'; readonly date: string };
/** The level the player is on, not an old one again. */
export const isNext = (slot: Slot) => slot.kind === 'level' && slot.n === useProgress.getState().level;
/** Where a board is kept. The newest level has its own place, so playing an old one again never loses it. */
const placeOf = (slot: Slot) => own(slot.kind === 'day' ? `play.v1.day.${slot.date}` : isNext(slot) ? 'play.v1.level' : 'play.v1.again');
export const keyOf = (slot: Slot) => (slot.kind === 'level' ? `${slot.n}` : slot.date);

const Snapshot = z.object({ cells: z.string(), lives: z.number().int().min(0).max(game.LIVES), run: z.number(), bestRun: z.number(), score: z.number(), lost: z.number().int().min(0).optional() });
type Kept = z.infer<typeof Snapshot>;
/** A board saved before lost lives were counted still shows its wrong tries, unless they were undone. */
const counted = <T extends Kept>(s: T, atLeast = 0) => ({ ...s, lost: s.lost ?? Math.max(atLeast, game.LIVES - s.lives, [...s.cells].filter((c) => c === 'w').length) });
const Saved = Snapshot.extend({
  level: z.number(),
  board: z.string(),
  past: z.array(Snapshot),
  undos: z.number().int().min(0).max(game.UNDOS).default(game.UNDOS),
  helps: z.object({ hint: z.number(), ruleOut: z.number(), placeOne: z.number() }),
  slips: z.number().default(0),
  from: z.number().default(0),
  again: z.number().default(0),
  seconds: z.number(),
});

/** What finishing a board brought, besides the points. */
export type Gains = { readonly prizes: readonly Prize[]; readonly contest: { readonly lives: number; readonly grown: number } | null; /** The points of a contest that ran out while this board was played. */ readonly ended: number | null; /** For someone who is ready for bigger boards: how far ahead on the path those are, and after how many levels without help. */ readonly bigger: { readonly ahead: number; readonly after: number } | null };
const NOTHING: Gains = { prizes: [], contest: null, ended: null, bigger: null };

type Play = {
  slot: Slot | null;
  session: game.Session | null;
  hint: game.Hint | null;
  seconds: number;
  gains: Gains;
  /** Reads ahead what was kept of a board, so that it is there in the first frame when it is opened. */
  prepare(slot: Slot): Promise<void>;
  open(slot: Slot, largest: number): Promise<void>;
  tap(cell: number, spot?: Spot, down?: number, up?: number): void;
  place(cell: number): void;
  note(cells: readonly number[], on: boolean): void;
  undo(): void;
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
  let room = 0;
  let read: { readonly place: string; readonly saved: z.infer<typeof Saved> | null } | null = null;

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
    const { cells, lives, lost, run, bestRun, score, past, undos, helps, slips, from, again } = s;
    void save(placeOf(slot), { cells, lives, lost, run, bestRun, score, past, undos, helps, slips, from, again, board: pack(s.board), level: slot.kind === 'level' ? slot.n : 0, seconds });
  };
  const boardFor = (slot: Slot) => (slot.kind === 'day' ? dailyBoard(slot.date) : levelBoard(slot.n + (isNext(slot) ? aheadOf(useProgress.getState()) : 0), room));
  /** The newest level's board as it would be with the switch for bigger boards the other way. */
  const otherFor = (slot: Slot) => {
    const { ahead, settings } = useProgress.getState();
    return slot.kind === 'level' && isNext(slot) && ahead ? levelBoard(slot.n + (settings.bigger ? 0 : ahead), room) : null;
  };
  const options = () => ({ noteAround: useProgress.getState().settings.noteAround });

  return {
    slot: null,
    session: null,
    hint: null,
    seconds: 0,
    gains: NOTHING,
    prepare: async (slot) => {
      const place = placeOf(slot);
      read = null;
      const saved = await load(place, Saved);
      read = { place, saved };
    },
    open: async (slot, largest) => {
      taps.forget();
      room = largest;
      set({ slot, session: null, hint: null, seconds: 0, gains: NOTHING });
      const known = read?.place === placeOf(slot) ? read : null;
      read = null;
      // Nothing is waited for when it was read ahead, so there is no empty frame.
      const saved = known ? known.saved : await load(placeOf(slot), Saved);
      const usual = boardFor(slot);
      if (get().slot !== slot || !usual) return;
      // One that was begun before the switch was moved stays till it is done. So the switch is no way round what starting again costs.
      const other = saved && saved.board !== pack(usual) ? otherFor(slot) : null;
      const board = other && saved?.board === pack(other) ? other : usual;
      if (saved && saved.board === pack(board) && saved.cells.length === board.size ** 2 && saved.level === (slot.kind === 'level' ? slot.n : 0)) {
        const { board: line, seconds, level: _level, ...rest } = saved;
        // Without another go, every slip so far was on this one.
        const now = counted(rest, rest.again ? 0 : rest.slips);
        set({ session: { ...now, past: game.takeable(rest.past.map((p) => counted(p)), now), board: unpack(line), status: rest.lives > 0 ? 'playing' : 'outOfLives', event: { kind: 'start' }, turn: 0 }, seconds });
      } else set({ session: game.start(board, isNext(slot) ? useProgress.getState().run : 0) });
    },
    tap: (cell, spot, down = Date.now(), up = Date.now()) => {
      const { session, hint } = get();
      if (!session) return;
      // While a hint has the screen, a tap on the board only puts it away. It can still be the first of two.
      if (hint) {
        taps.first(cell, spot, up, session, down);
        return set({ hint: null });
      }
      const first = taps.second(cell, spot, down, useProgress.getState().settings.slowerTaps ? SLOW_DOUBLE_TAP : undefined);
      // The first tap already noted the cell. Take that back, so the two taps are one act.
      if (first) return move(() => ({ ...game.place(first.before, first.cell, options()), turn: session.turn + 1 }));
      if (taps.justNow(cell, down) && session.cells[cell] === 'n') taps.forget();
      else taps.first(cell, spot, up, session, down);
      move((s) => game.note(s, [cell], s.cells[cell] === '.'));
    },
    place: (cell) => move((s) => game.place(s, cell, options())),
    note: (cells, on) => { taps.forget(); if (get().hint) return set({ hint: null }); move((s) => game.note(s, cells, on)); },
    undo: () => move(game.undo),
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
    restart: () => {
      move(game.restart);
      const { slot, session } = get();
      const board = slot && boardFor(slot);
      if (!session || !board || pack(board) === pack(session.board)) return;
      // Starting again is the moment to change to the size that was asked for.
      set({ session: game.start(board, session.run), hint: null, seconds: 0 });
      keep();
    },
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
    const contest = running && usePlayers.getState().wonLevel(game.kept(s), Date.now());
    // Its time ran out along the way. It is over now, so this is said once.
    if (running && !contest) usePlayers.getState().settleContest(Date.now());
    useProgress.getState().playedOn(today());
    const next = isNext(slot);
    if (slot.kind === 'level') useProgress.getState().finishLevel(slot.n, { ...s, flawless: flawless(s) });
    else useProgress.getState().finishDay(slot.date, { seconds, helps: s.helps.hint + s.helps.ruleOut + s.helps.placeOne });
    const prizes = gained(before, deedsNow());
    // One thing at a time: something earned comes first, and the question waits for the next level.
    const now = useProgress.getState();
    const ahead = next && !prizes.length && isReady(now) ? further(now.level, aheadOf(now), room) : null;
    const bigger = ahead === null ? null : { ahead, after: now.flawless };
    if (bigger) now.askedBigger();
    set({ gains: { prizes, contest, bigger, ended: running && !contest ? running.points : null } });
  }
});

// A board belongs to the player who opened it.
usePlayers.subscribe((is, was) => { if (is.now !== was.now) usePlay.setState({ slot: null, session: null, hint: null }); });
