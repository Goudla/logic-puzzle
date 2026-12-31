import { z } from 'zod';
import { loadAll, replaceAll } from '../../lib/storage';
import { KEY as PLAYERS, MOST_PLAYERS, Saved as Players, placeFor, usePlayers } from '../players/store';
import { usePlay } from '../play/store';
import { KEY as PROGRESS, Saved as Progress, useProgress } from '../progress';

const VERSION = 1;
const GAME = 'logic-puzzle';
const Day = z.iso.date();
const Backup = z.object({ game: z.literal(GAME), version: z.number().int().min(1), saved: Day, all: z.record(z.string(), z.unknown()) });

/** Well past the year 2100 as a time, and past anything a player gets to as a number. */
const HIGHEST = 5e12;
const HIGHEST_LEVEL = 100_000;
/** A number that no game writes would be believed and then break a screen for good. */
const sane = (value: unknown): boolean => (typeof value === 'number' ? Math.abs(value) <= HIGHEST : typeof value !== 'object' || value === null || Object.values(value).every(sane));

/** What belongs to a game: the players, how far each has come, and the boards they are in the middle of. */
const ours = (key: string) => /^(player\.\d+\.)?(progress\.v1|play\.v1\.[\w.-]+)$/.test(key) || key === PLAYERS;

export type Found = { readonly kind: 'wrong' | 'newer' } | { readonly kind: 'game'; readonly saved: string; readonly players: readonly { readonly id: string; readonly name: string; readonly level: number }[]; readonly all: Readonly<Record<string, unknown>> };

/** Every player's game as the text of a file. */
export async function pack(date: string): Promise<string> {
  return JSON.stringify({ game: GAME, version: VERSION, saved: date, all: await loadAll(ours) });
}

/** What is in a file, without touching anything. A file can come from anywhere, so nothing in it is taken on trust. */
export function look(text: string): Found {
  let data: unknown;
  try { data = JSON.parse(text); } catch { return { kind: 'wrong' }; }
  const file = Backup.safeParse(data);
  if (!file.success) return { kind: 'wrong' };
  if (file.data.version > VERSION) return { kind: 'newer' };
  const all = Object.fromEntries(Object.entries(file.data.all).filter(([key]) => ours(key)));
  // Someone who never made a second player has no list.
  const list = all[PLAYERS] === undefined ? [{ id: '1', name: '' }] : Players.safeParse(all[PLAYERS]).data?.list;
  if (!list || !sane(all) || list.length > MOST_PLAYERS || new Set(list.map((p) => p.id)).size < list.length || !list.every((p) => /^[1-9]\d{0,5}$/.test(p.id))) return { kind: 'wrong' };
  const players = list.map(({ id, name }) => {
    const kept = all[placeFor(id, PROGRESS)];
    const game = Progress.safeParse(kept).data;
    const fits = game && game.level <= HIGHEST_LEVEL && [...Object.keys(game.days), ...game.played].every((d) => Day.safeParse(d).success);
    return { id, name, level: kept === undefined ? 1 : fits ? game.level : undefined };
  });
  return players.every((p): p is typeof p & { level: number } => p.level !== undefined) ? { kind: 'game', saved: file.data.saved, players, all } : { kind: 'wrong' };
}

/** Puts a game from a file in the place of the one here. False, and nothing changed, if it doesn't fit. */
export async function restore({ all }: Extract<Found, { kind: 'game' }>): Promise<boolean> {
  if (!(await replaceAll(ours, all))) return false;
  usePlay.setState({ slot: null, session: null, hint: null });
  await usePlayers.getState().open();
  await useProgress.getState().open();
  return true;
}
