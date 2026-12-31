import { z } from 'zod';
import { create } from 'zustand';
import { forgetAll, load, save } from '../../lib/storage';
import { Contest, Result, begin, isOn, lower, settle, win } from '../contest/contest';
import type { Sentences } from '../../words';

export const KEY = 'players.v1';
const Player = z.object({
  id: z.string(),
  /** Only if they want one. It never leaves the device. */
  name: z.string().max(14),
  face: z.number().int().min(0),
  frame: z.number().int().min(0),
  contest: Contest.nullable().default(null),
  best: z.array(Result).default([]),
  /** The points of a contest that ran out, until the player has seen it or starts another. */
  over: z.number().int().nullable().default(null),
});
export const Saved = z.object({ now: z.string(), list: z.array(Player).min(1) });
export type Player = z.infer<typeof Player>;

/** The first player keeps what was saved before there were players, so an old save is theirs. */
const FIRST = '1';
export const MOST_PLAYERS = 6;
const fresh = (id: string, face = 0): Player => ({ id, name: '', face, frame: 0, contest: null, best: [], over: null });

/** Where something of a player's is kept. */
export const placeFor = (id: string, key: string) => (id === FIRST ? key : `player.${id}.${key}`);

type Players = z.infer<typeof Saved> & {
  open(): Promise<void>;
  add(): string;
  pick(id: string): void;
  dress(change: Partial<Pick<Player, 'name' | 'face' | 'frame'>>): void;
  remove(id: string): void;
  startContest(now: number): void;
  /** A level won in a contest. Says what it was worth, or nothing outside one. */
  wonLevel(lives: number, now: number): { lives: number; grown: number } | null;
  lowerContest(now: number): void;
  settleContest(now: number): void;
  /** Back to what everyone has from the start. */
  startOver(): void;
  seenOver(): void;
};

export const usePlayers = create<Players>((set, get) => {
  const keep = (change: Partial<z.infer<typeof Saved>>) => {
    set(change);
    const { now, list } = get();
    void save(KEY, { now, list });
  };
  const alter = (change: (p: Player) => Partial<Player>) => keep({ list: get().list.map((p) => (p.id === get().now ? { ...p, ...change(p) } : p)) });
  return {
    now: FIRST,
    list: [fresh(FIRST)],
    open: async () => {
      const saved = await load(KEY, Saved);
      const { now, list } = saved ?? { now: FIRST, list: [fresh(FIRST)] };
      set({ list, now: list.some((p) => p.id === now) ? now : list[0].id });
    },
    add: () => {
      const { list } = get();
      const id = String(Math.max(...list.map((p) => Number(p.id))) + 1);
      // Everyone starts with a different one of the faces that are there from the start.
      const face = [0, 1, 2].find((f) => list.every((p) => p.face !== f)) ?? list.length % 3;
      keep({ list: [...list, fresh(id, face)] });
      return id;
    },
    pick: (now) => keep({ now }),
    dress: (change) => alter(() => change),
    remove: (id) => {
      const list = get().list.filter((p) => p.id !== id);
      if (!list.length) return;
      keep({ list, now: get().now === id ? list[0].id : get().now });
      void forgetAll((key) => (id === FIRST ? /^(play|progress)\./.test(key) : key.startsWith(placeFor(id, ''))));
    },
    startContest: (now) => alter((p) => ({ best: [...settle(p.contest, p.best, now).best], contest: begin(now), over: null })),
    wonLevel: (lives, now) => {
      const { contest } = me(get());
      if (!contest || !isOn(contest, now)) return null;
      alter(() => ({ contest: win(contest, lives) }));
      return { lives, grown: contest.grown };
    },
    startOver: () => alter((p) => ({ contest: null, over: null, best: [], face: p.face < 3 ? p.face : 0, frame: p.frame < 2 ? p.frame : 0 })),
    seenOver: () => { if (me(get()).over !== null) alter(() => ({ over: null })); },
    lowerContest: (now) => alter((p) => (p.contest && isOn(p.contest, now) ? { contest: lower(p.contest) } : {})),
    settleContest: (now) => { const { contest, best } = me(get()); if (contest && !isOn(contest, now)) alter(() => ({ contest: null, over: contest.points, best: [...settle(contest, best, now).best] })); },
  };
});

export const me = ({ now, list }: Pick<Players, 'now' | 'list'>): Player => list.find((p) => p.id === now) ?? list[0];
/** What a player is called. A number stays with its player when another one goes. */
export const nameOf = (list: readonly Player[], id: string, { players }: Sentences) => list.find((p) => p.id === id)?.name.trim() || players.nameless(id);
