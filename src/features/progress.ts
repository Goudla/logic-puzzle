import { z } from 'zod';
import { create } from 'zustand';
import { forgetAll, load, save } from '../lib/storage';
import { LEARNING } from '../engine/level-path';
import { type Language, isLanguage } from '../words';
import { me, placeFor, usePlayers } from './players/store';
import { type Deeds, WEEK } from './prizes/earned';

export const KEY = 'progress.v1';
/** Where something of the player who is playing is kept. */
export const own = (key: string) => placeFor(usePlayers.getState().now, key);
const Result = z.object({ seconds: z.number().min(0), helps: z.number().int().min(0) });
const Settings = z.object({ sound: z.boolean(), music: z.boolean().default(true), voice: z.boolean().default(true), vibration: z.boolean(), patterns: z.boolean(), noteAround: z.boolean(), lessMovement: z.boolean(), /** It was called `slowTaps` while the lesson could turn it on by itself. The new name puts it back to off once for everyone. */ slowerTaps: z.boolean().default(false), /** Off puts someone who went ahead back on the usual boards. */ bigger: z.boolean().default(true), /** Left out while the game follows the phone. */ language: z.custom<Language>(isLanguage).optional().catch(undefined) });
export const Saved = z.object({
  /** The level the player is on. */
  level: z.number().int().min(1),
  score: z.number().int().min(0),
  streak: z.number().int().min(0),
  bestStreak: z.number().int().min(0),
  /** Right pieces in a row, from one level to the next, until a mistake. */
  run: z.number().int().min(0).default(0),
  bestRun: z.number().int().min(0).default(0),
  /** How many levels further on the path the boards come from, once the player has asked for bigger ones. */
  ahead: z.number().int().min(0).max(1000).default(0),
  /** Levels in a row with no help and no mistakes, since the last time they were asked. */
  flawless: z.number().int().min(0).default(0),
  /** How often they were asked and went on as before. */
  declined: z.number().int().min(0).default(0),
  days: z.record(z.string(), Result),
  /** Dates on which at least one board was finished. */
  played: z.array(z.string()).default([]),
  /** Things earned that the player has looked at. */
  seen: z.array(z.string()).default([]),
  seenRules: z.boolean(),
  /** Helpers the player has met. Each gets a short lesson the first time. */
  met: z.array(z.string()).default([]),
  settings: Settings,
});
export type Settings = z.infer<typeof Settings>;
export type DayResult = z.infer<typeof Result>;
export type Saved = z.infer<typeof Saved>;

const fresh: Saved = { level: 1, score: 0, streak: 0, bestStreak: 0, run: 0, bestRun: 0, ahead: 0, flawless: 0, declined: 0, days: {}, played: [], seen: [], seenRules: false, met: [], settings: { sound: true, music: true, voice: true, vibration: true, patterns: true, noteAround: false, lessMovement: false, slowerTaps: false, bigger: true } };

type Progress = Saved & {
  ready: boolean;
  /** The player whose progress this is. It is saved under them, also while another one takes over. */
  owner: string;
  open(): Promise<void>;
  finishLevel(level: number, result: { score: number; run: number; bestRun: number; flawless: boolean }): void;
  /** The question was put. Going on without an answer is a no, and the next time is further off. */
  askedBigger(): void;
  goBigger(ahead: number): void;
  loseStreak(): void;
  finishDay(date: string, result: DayResult): void;
  /** A board was finished on this date. */
  playedOn(date: string): void;
  see(ids: readonly string[]): void;
  change(settings: Partial<Settings>): void;
  rulesSeen(): void;
  meet(helper: string): void;
  reset(): void;
};

export const useProgress = create<Progress>((set, get) => {
  const keep = (change: Partial<Saved>) => {
    set(change);
    const { level, score, streak, bestStreak, run, bestRun, ahead, flawless, declined, days, played, seen, seenRules, met, settings } = get();
    void save(placeFor(get().owner, KEY), { level, score, streak, bestStreak, run, bestRun, ahead, flawless, declined, days, played, seen, seenRules, met, settings });
  };
  return {
    ...fresh,
    ready: false,
    owner: '1',
    open: async () => { const owner = usePlayers.getState().now; set({ ...((await load(placeFor(owner, KEY), Saved)) ?? fresh), owner, ready: true }); },
    finishLevel: (level, { score, run, bestRun, flawless }) => {
      const now = get();
      // Playing an old level again changes nothing.
      if (level !== now.level) return keep({ seenRules: true });
      const streak = now.streak + 1;
      keep({ seenRules: true, level: level + 1, score: now.score + score, streak, bestStreak: Math.max(streak, now.bestStreak), run, bestRun: Math.max(bestRun, now.bestRun), flawless: flawless ? now.flawless + Number(level > LEARNING) : 0 });
    },
    askedBigger: () => keep({ flawless: 0, declined: get().declined + 1 }),
    goBigger: (ahead) => keep({ ahead, declined: 0, settings: { ...get().settings, bigger: true } }),
    loseStreak: () => keep({ streak: 0, flawless: 0 }),
    // The fastest go at a day is the one that counts.
    finishDay: (date, result) => { const had = get().days[date]; if (!had || result.seconds < had.seconds) keep({ days: { ...get().days, [date]: result } }); },
    playedOn: (date) => { if (!get().played.includes(date)) keep({ played: [...get().played, date] }); },
    see: (ids) => { const more = ids.filter((id) => !get().seen.includes(id)); if (more.length) keep({ seen: [...get().seen, ...more] }); },
    change: (settings) => keep({ settings: { ...get().settings, ...settings } }),
    rulesSeen: () => keep({ seenRules: true }),
    meet: (helper) => { if (!get().met.includes(helper)) keep({ met: [...get().met, helper] }); },
    reset: () => { void forgetAll((key) => key.startsWith(placeFor(get().owner, 'play.'))); usePlayers.getState().startOver(); keep({ ...fresh, settings: get().settings }); },
  };
});

/** Levels in a row with no help and no mistakes that show someone is ready for more. After each no it takes longer, and someone who switched them off isn't asked. */
const ENOUGH = 5;
export const isReady = ({ flawless, declined, settings }: Pick<Saved, 'flawless' | 'declined' | 'settings'>) => settings.bigger && flawless >= ENOUGH * 2 ** Math.min(declined, 3);
/** How far ahead of their level this player's boards come from. */
export const aheadOf = ({ ahead, settings }: Pick<Saved, 'ahead' | 'settings'>) => (settings.bigger ? ahead : 0);

/** All that counts towards something to earn. */
export function deedsOf(p: Pick<Saved, 'level' | 'played' | 'days' | 'bestRun'>, { contest, best }: Pick<ReturnType<typeof me>, 'contest' | 'best'>): Deeds {
  return { levels: p.level - 1, weeks: Math.floor(p.played.length / WEEK), dailies: Object.keys(p.days).length, run: p.bestRun, contest: Math.max(0, contest?.points ?? 0, ...best.map((b) => b.points)) };
}
export const deedsNow = () => deedsOf(useProgress.getState(), me(usePlayers.getState()));

/** Hands the game to another player on this device. */
export async function playAs(id: string) {
  const theirs = (await load(placeFor(id, KEY), Saved)) ?? fresh;
  usePlayers.getState().pick(id);
  useProgress.setState({ ...theirs, owner: id });
}

/** Starts a new player, as loud or as quiet as the one before and in the same language: that is about the room, not about the player. */
export function playAsNew() {
  const { sound, music, voice, vibration, language } = useProgress.getState().settings;
  const { add, pick } = usePlayers.getState();
  const owner = add();
  pick(owner);
  useProgress.setState({ ...fresh, owner });
  useProgress.getState().change({ sound, music, voice, vibration, language });
}

/** The level each player is on. */
export async function levelsOf(ids: readonly string[]): Promise<Record<string, number>> {
  return Object.fromEntries(await Promise.all(ids.map(async (id) => [id, (await load(placeFor(id, KEY), Saved))?.level ?? 1] as const)));
}
