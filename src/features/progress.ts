import { z } from 'zod';
import { create } from 'zustand';
import { load, save } from '../lib/storage';

const KEY = 'progress.v1';
const Result = z.object({ seconds: z.number().min(0), helps: z.number().int().min(0) });
const Settings = z.object({ sound: z.boolean(), music: z.boolean().default(true), voice: z.boolean().default(true), vibration: z.boolean(), patterns: z.boolean(), noteAround: z.boolean(), lessMovement: z.boolean(), slowTaps: z.boolean().default(false) });
const Saved = z.object({
  /** The level the player is on. */
  level: z.number().int().min(1),
  score: z.number().int().min(0),
  streak: z.number().int().min(0),
  bestStreak: z.number().int().min(0),
  /** Right pieces in a row, from one level to the next, until a mistake. */
  run: z.number().int().min(0).default(0),
  bestRun: z.number().int().min(0).default(0),
  days: z.record(z.string(), Result),
  seenRules: z.boolean(),
  /** Helpers the player has met. Each gets a short lesson the first time. */
  met: z.array(z.string()).default([]),
  settings: Settings,
});
export type Settings = z.infer<typeof Settings>;
export type DayResult = z.infer<typeof Result>;
type Saved = z.infer<typeof Saved>;

const fresh: Saved = { level: 1, score: 0, streak: 0, bestStreak: 0, run: 0, bestRun: 0, days: {}, seenRules: false, met: [], settings: { sound: true, music: true, voice: true, vibration: true, patterns: true, noteAround: false, lessMovement: false, slowTaps: false } };

type Progress = Saved & {
  ready: boolean;
  open(): Promise<void>;
  finishLevel(level: number, result: { score: number; run: number; bestRun: number }): void;
  loseStreak(): void;
  finishDay(date: string, result: DayResult): void;
  change(settings: Partial<Settings>): void;
  rulesSeen(): void;
  meet(helper: string): void;
  reset(): void;
};

export const useProgress = create<Progress>((set, get) => {
  const keep = (change: Partial<Saved>) => {
    set(change);
    const { level, score, streak, bestStreak, run, bestRun, days, seenRules, met, settings } = get();
    void save(KEY, { level, score, streak, bestStreak, run, bestRun, days, seenRules, met, settings });
  };
  return {
    ...fresh,
    ready: false,
    open: async () => set({ ...((await load(KEY, Saved)) ?? fresh), ready: true }),
    finishLevel: (level, { score, run, bestRun }) => {
      const now = get();
      // Playing an old level again changes nothing.
      if (level !== now.level) return keep({ seenRules: true });
      const streak = now.streak + 1;
      keep({ seenRules: true, level: level + 1, score: now.score + score, streak, bestStreak: Math.max(streak, now.bestStreak), run, bestRun: Math.max(bestRun, now.bestRun) });
    },
    loseStreak: () => keep({ streak: 0 }),
    finishDay: (date, result) => { if (!get().days[date]) keep({ days: { ...get().days, [date]: result } }); },
    change: (settings) => keep({ settings: { ...get().settings, ...settings } }),
    rulesSeen: () => keep({ seenRules: true }),
    meet: (helper) => { if (!get().met.includes(helper)) keep({ met: [...get().met, helper] }); },
    reset: () => keep(fresh),
  };
});
