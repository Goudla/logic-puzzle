import { beforeEach, expect, test, vi } from 'vitest';

const kept = new Map<string, string>();
let full = false;
vi.mock('@react-native-async-storage/async-storage', () => ({ default: {
  getItem: async (k: string) => kept.get(k) ?? null, setItem: async (k: string, v: string) => void kept.set(k, v), removeItem: async (k: string) => void kept.delete(k), getAllKeys: async () => [...kept.keys()],
  multiGet: async (keys: string[]) => keys.map((k) => [k, kept.get(k) ?? null]),
  multiSet: async (all: [string, string][]) => { for (const [i, [k, v]] of all.entries()) { if (full && i === 1) { full = false; throw new Error('full'); } kept.set(k, v); } },
  multiRemove: async (keys: string[]) => keys.forEach((k) => kept.delete(k)),
} }));
const { look, pack, restore } = await import('../src/features/keep/backup');
const { useProgress, playAs, playAsNew } = await import('../src/features/progress');
const { usePlayers } = await import('../src/features/players/store');

/** What a build from before there were languages, players or contests wrote. */
const old = { level: 27, score: 9120, streak: 4, bestStreak: 11, days: { '2027-01-05': { seconds: 143, helps: 1, placed: [3, 9] } }, seenRules: true, met: ['hint'], settings: { sound: false, vibration: true, patterns: true, noteAround: false, lessMovement: false } };
const settled = () => new Promise((done) => { setTimeout(done, 5); });
beforeEach(async () => {
  kept.clear(); full = false;
  kept.set('progress.v1', JSON.stringify(old));
  await usePlayers.getState().open();
  await useProgress.getState().open();
});

test('a game goes into a file and comes back on another device, players, settings and all', async () => {
  usePlayers.getState().dress({ name: 'Pip' });
  playAsNew();
  useProgress.getState().change({ language: 'fr' });
  await settled();
  const file = await pack('2027-03-01');
  const before = new Map(kept);
  // Another device, with a game of its own and something that isn't ours.
  kept.clear();
  kept.set('progress.v1', JSON.stringify({ ...old, level: 3 }));
  kept.set('player.7.progress.v1', JSON.stringify(old));
  kept.set('someone.else', '"stays"');
  const found = look(file);
  expect(found).toMatchObject({ kind: 'game', saved: '2027-03-01', players: [{ name: 'Pip', level: 27 }, { name: '', level: 1 }] });
  expect(found.kind === 'game' && await restore(found)).toBe(true);
  await settled();
  expect(kept.get('someone.else')).toBe('"stays"');
  expect(kept.has('player.7.progress.v1')).toBe(false);
  for (const [key, text] of before) expect(JSON.parse(kept.get(key)!), key).toEqual(JSON.parse(text));
  expect(useProgress.getState()).toMatchObject({ level: 1, settings: { language: 'fr' } });
  await playAs('1');
  expect(useProgress.getState()).toMatchObject({ level: 27, score: 9120, days: { '2027-01-05': { seconds: 143 } } });
  expect(useProgress.getState().settings.language).toBeUndefined();
});

test('a file from a version before players and languages still loads', async () => {
  const found = look(JSON.stringify({ game: 'logic-puzzle', version: 1, saved: '2027-01-06', all: { 'progress.v1': old } }));
  expect(found).toMatchObject({ kind: 'game', players: [{ id: '1', level: 27 }] });
});

test('any other file is turned away, and nothing changes', () => {
  const good = { game: 'logic-puzzle', version: 1, saved: '2027-01-06', all: { 'progress.v1': old } };
  for (const bad of ['', 'hello', '[]', 'null', '{}', { ...good, game: 'another' }, { ...good, saved: 'yesterday' }, { ...good, saved: '2026-13-45' }, { ...good, all: { 'progress.v1': { ...old, days: { 1: { seconds: 3, helps: 0 } } } } }, { ...good, all: { ...good.all, 'players.v1': { now: '1', list: [{ id: '1', name: '', face: 0, frame: 0 }, { id: '01', name: '', face: 0, frame: 0 }] } } }, { ...good, all: { 'progress.v1': { ...old, level: 9007199254740991 } } }, { ...good, all: { ...good.all, 'players.v1': { now: '1', list: [{ id: '1', name: '', face: 0, frame: 0, best: [{ start: 9e99, points: 3 }] }] } } }, { ...good, all: { 'progress.v1': { level: 'lots' } } }, { ...good, all: { 'players.v1': 4 } }]) {
    expect(look(typeof bad === 'string' ? bad : JSON.stringify(bad)), JSON.stringify(bad)).toEqual({ kind: 'wrong' });
  }
  expect(look(JSON.stringify({ ...good, version: 2 }))).toEqual({ kind: 'newer' });
  // What isn't part of a game is left out of it.
  const found = look(JSON.stringify({ ...good, all: { ...good.all, 'someone.else': 1, '__proto__x': 2 } }));
  expect(found.kind === 'game' && Object.keys(found.all)).toEqual(['progress.v1']);
});

test('a game that doesn’t fit leaves the one here as it was', async () => {
  const found = look(JSON.stringify({ game: 'logic-puzzle', version: 1, saved: '2027-01-06', all: { 'progress.v1': { ...old, level: 90 }, 'player.4.progress.v1': old } }));
  full = true;
  expect(found.kind === 'game' && await restore(found)).toBe(false);
  expect(JSON.parse(kept.get('progress.v1')!).level).toBe(27);
  expect(kept.has('player.4.progress.v1')).toBe(false);
});

test('a swap that was cut short is taken back the next time the game opens', async () => {
  const { undoSwap } = await import('../src/lib/storage');
  const before = new Map(kept);
  // The game was closed after writing some of it.
  kept.set('swap.v1', JSON.stringify({ before: [...before], added: ['player.4.progress.v1'] }));
  kept.set('progress.v1', JSON.stringify({ ...old, level: 90 }));
  kept.set('player.4.progress.v1', JSON.stringify(old));
  await undoSwap();
  expect([...kept]).toEqual([...before]);
});
