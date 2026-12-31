import { z } from 'zod';

/** One player's 24 hours. Plain data and pure functions, and the time is always handed in. */
export const Contest = z.object({
  start: z.number(),
  points: z.number().int().min(0),
  /** What each life left is worth. It grows with every level won, and a second go lowers it. */
  times: z.number().int().min(1),
  levels: z.number().int().min(0),
});
export type Contest = z.infer<typeof Contest>;

export const Result = z.object({ start: z.number(), points: z.number().int().min(0) });
export type Result = z.infer<typeof Result>;

const HOURS = 24;
export const LASTS = HOURS * 3_600_000;
export const MOST = 5;
/** Opens after this level, a little after the daily, so that one new thing comes at a time. */
export const CONTEST_FROM = 13;
/** Earlier days that a player keeps, the best ones. */
const KEPT = 3;

export const begin = (now: number): Contest => ({ start: now, points: 0, times: 1, levels: 0 });
export const isOn = (c: Contest | null, now: number) => !!c && now >= c.start && now < c.start + LASTS;
export const minutesLeft = (c: Contest, now: number) => Math.max(0, Math.ceil((c.start + LASTS - now) / 60_000));

export const win = (c: Contest, lives: number): Contest => ({ ...c, points: c.points + lives * c.times, times: Math.min(MOST, c.times + 1), levels: c.levels + 1 });
export const lower = (c: Contest): Contest => ({ ...c, times: Math.max(1, c.times - 1) });

/** Puts a contest whose time is up among the player's best days. One without points leaves no mark. */
export function settle(c: Contest | null, best: readonly Result[], now: number): { contest: Contest | null; best: readonly Result[] } {
  if (!c || isOn(c, now)) return { contest: c, best };
  const all = c.points ? [...best, { start: c.start, points: c.points }] : best;
  return { contest: null, best: [...all].sort((a, b) => b.points - a.points).slice(0, KEPT) };
}

export type Row = { readonly player: string; readonly points: number; /** Null while it is still going on. */ readonly start: number | null };
type Entrant = { readonly id: string; readonly contest: Contest | null; readonly best: readonly Result[] };

/** Everyone on this device: what each player has now, or their best day, and the earlier days of the one who is looking. */
export function table(players: readonly Entrant[], me: string, now: number): Row[] {
  const rows = players.flatMap(({ id, contest, best: earlier }) => {
    const { contest: on, best } = settle(contest, earlier, now);
    const days = best.map(({ start, points }) => ({ player: id, points, start }));
    if (id === me) return [...(on ? [{ player: id, points: on.points, start: null }] : []), ...days];
    return on && on.points >= (days[0]?.points ?? 0) ? [{ player: id, points: on.points, start: null }] : days.slice(0, 1);
  });
  return rows.sort((a, b) => b.points - a.points || Number(a.start !== null) - Number(b.start !== null));
}
