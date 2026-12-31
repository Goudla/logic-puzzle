import { expect, test, vi } from 'vitest';
import { levelBoard, today } from '../src/content/boards';
import { further } from '../src/engine/level-path';
import { sentences } from '../src/words';

const kept = new Map<string, string>();
vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async (k: string) => kept.get(k) ?? null, setItem: async (k: string, v: string) => void kept.set(k, v), removeItem: async (k: string) => void kept.delete(k), getAllKeys: async () => [...kept.keys()] } }));
const { useProgress, playAs, playAsNew, levelsOf } = await import('../src/features/progress');
const { usePlay } = await import('../src/features/play/store');
const { me, nameOf, usePlayers } = await import('../src/features/players/store');

/** What the first build that reached a phone wrote. */
const first = { level: 27, score: 9120, streak: 4, bestStreak: 11, days: { '2027-01-05': { seconds: 143, helps: 1, placed: [3, 9] } }, seenRules: true, met: ['hint'], settings: { sound: false, vibration: true, patterns: true, noteAround: false, lessMovement: false } };

test('a save from an older version still opens, and what is new starts at its usual value', async () => {
  kept.set('progress.v1', JSON.stringify(first));
  await useProgress.getState().open();
  expect(useProgress.getState()).toMatchObject({ level: 27, score: 9120, bestStreak: 11, run: 0, days: { '2027-01-05': { seconds: 143 } }, settings: { sound: false, music: true, voice: true }, played: [], seen: [] });
});

const finish = async (n: number) => {
  const play = usePlay.getState;
  await play().open({ kind: 'level', n }, 8);
  const { board } = play().session!;
  for (const c of board.solution) if (!board.givens.includes(c)) play().place(c);
  return board.size - board.givens.length;
};

test('a run goes on into the next level, and an old level played again leaves it alone', async () => {
  const play = usePlay.getState;
  const run = await finish(27);
  expect(useProgress.getState()).toMatchObject({ level: 28, run, bestRun: run });
  await finish(5);
  expect(useProgress.getState().run).toBe(run);
  await play().open({ kind: 'level', n: 28 }, 8);
  expect(play().session!.run).toBe(run);
});

test('a day counts once however much is played, and a day off changes nothing', () => {
  const { playedOn } = useProgress.getState();
  useProgress.setState({ played: [] });
  for (const d of ['2027-03-01', '2027-03-01', '2027-03-05', '2027-04-20']) playedOn(d);
  expect(useProgress.getState().played).toEqual(['2027-03-01', '2027-03-05', '2027-04-20']);
});

test('a second player starts afresh, in the same quiet room, and the first finds everything as it was', async () => {
  const before = useProgress.getState();
  playAsNew();
  expect(useProgress.getState()).toMatchObject({ level: 1, played: [], days: {}, settings: { sound: false, patterns: true } });
  expect(usePlay.getState().session).toBeNull();
  await finish(1);
  expect(useProgress.getState().level).toBe(2);
  const { list, now } = usePlayers.getState();
  expect([list.length, now, nameOf(list, now, sentences.en), me(usePlayers.getState()).face]).toEqual([2, '2', 'Player 2', 1]);
  expect(await levelsOf(['1', '2'])).toEqual({ 1: before.level, 2: 2 });
  await playAs('1');
  expect(useProgress.getState()).toMatchObject({ level: before.level, played: before.played, days: before.days });
});

test('a contest counts the levels won in it, and another go takes away some of what they built up', async () => {
  const players = usePlayers.getState;
  players().startContest(Date.now());
  const { level } = useProgress.getState();
  await finish(level);
  expect(me(players()).contest).toMatchObject({ points: 6, grown: 1, levels: 1 });
  expect(usePlay.getState().gains.contest).toEqual({ lives: 3, grown: 0 });
  // An old level again is no part of it.
  await finish(3);
  expect(me(players()).contest).toMatchObject({ points: 6, grown: 1 });
  await usePlay.getState().open({ kind: 'level', n: level + 1 }, 8);
  const board = usePlay.getState().session!.board;
  usePlay.getState().note([board.regions.findIndex((_, i) => !board.solution.includes(i) && !board.givens.includes(i))], true);
  usePlay.getState().restart();
  expect(me(players()).contest).toMatchObject({ points: 6, grown: 0 });
});

test('someone who needs no help is asked about bigger boards, seldom, and can go back', async () => {
  const was = useProgress.getState();
const clean = async () => { await finish(useProgress.getState().level); return usePlay.getState().gains; };
  useProgress.setState({ level: 11, ahead: 0, flawless: 0, declined: 0, played: [today()] });
  const asked: (number | null)[] = [];
  for (let i = 0; i < 6; i++) asked.push((await clean()).bigger?.ahead ?? null);
  expect(asked.filter((a) => a !== null)).toEqual([20]);
  expect(useProgress.getState()).toMatchObject({ declined: 1, ahead: 0 });
  // Going on was a no. It takes twice as many before the next time, and a mistake starts the count again.
  expect(useProgress.getState().flawless).toBeLessThan(2);
  useProgress.getState().goBigger(20);
  const n = useProgress.getState().level;
  await usePlay.getState().open({ kind: 'level', n }, 8);
  expect(usePlay.getState().session!.board.seed).toBe(levelBoard(n + 20, 8).seed);
  useProgress.getState().change({ bigger: false });
  await usePlay.getState().open({ kind: 'level', n }, 8);
  expect(usePlay.getState().session!.board.seed).toBe(levelBoard(n, 8).seed);
  // A board that was begun stays when the switch is moved, so it is no way round a mistake. Starting again changes the size.
  usePlay.getState().place(usePlay.getState().session!.board.regions.findIndex((_, i) => !usePlay.getState().session!.board.solution.includes(i)));
  useProgress.getState().change({ bigger: true });
  await usePlay.getState().open({ kind: 'level', n }, 8);
  expect(usePlay.getState().session).toMatchObject({ lives: 2, board: { seed: levelBoard(n, 8).seed } });
  usePlay.getState().restart();
  expect(usePlay.getState().session).toMatchObject({ lives: 3, board: { seed: levelBoard(n + 20, 8).seed } });
  while (usePlay.getState().session!.status === 'playing') usePlay.getState().placeOne();
  expect(useProgress.getState().flawless).toBe(0);
  useProgress.setState(was);
});

test('bigger means clearly bigger on this screen, and there is an end to it', () => {
  expect([further(8, 0, 10), further(12, 0, 8), further(31, 0, 10), further(31, 0, 8), further(90, 0, 10)]).toEqual([20, 20, 50, null, null]);
});

test('changing players never puts one game in the place of the other, whatever is saved on the way', async () => {
  kept.set('player.2.progress.v1', JSON.stringify({ ...first, level: 5 }));
  const stop = usePlayers.subscribe(() => useProgress.getState().see(['face9']));
  await playAs('2');
  stop();
  expect(useProgress.getState().level).toBe(5);
  expect(JSON.parse(kept.get('player.2.progress.v1')!).level).toBe(5);
  await playAs('1');
});

test('a contest that ran out while nobody looked is told once, and then a new one can start', () => {
  const players = usePlayers.getState;
  players().startContest(Date.now() - 25 * 3_600_000);
  usePlayers.setState({ list: players().list.map((p) => (p.id === players().now ? { ...p, contest: { ...p.contest!, points: 12 } } : p)) });
  players().settleContest(Date.now());
  expect(me(players())).toMatchObject({ contest: null, over: 12 });
  players().startContest(Date.now());
  expect(me(players()).over).toBeNull();
});

test('a contest that ran out during a level says so on the finish', async () => {
  const at = useProgress.getState().level;
  usePlayers.getState().startContest(Date.now() - 25 * 3_600_000);
  await usePlay.getState().open({ kind: 'level', n: at }, 9);
  usePlayers.setState({ list: usePlayers.getState().list.map((p) => ({ ...p, contest: p.contest && { ...p.contest, points: 4 } })) });
  while (usePlay.getState().session!.status === 'playing') usePlay.getState().placeOne();
  expect(usePlay.getState().gains).toMatchObject({ contest: null, ended: 4 });
  // Once is enough: the next level says nothing of it.
  await usePlay.getState().open({ kind: 'level', n: at + 1 }, 9);
  while (usePlay.getState().session!.status === 'playing') usePlay.getState().placeOne();
  expect(usePlay.getState().gains).toMatchObject({ contest: null, ended: null });
  expect(me(usePlayers.getState())).toMatchObject({ contest: null, over: 4 });
});

test('a day keeps the fastest go at it', () => {
  const { finishDay } = useProgress.getState();
  finishDay('2027-01-02', { seconds: 300, helps: 0 });
  finishDay('2027-01-02', { seconds: 40, helps: 1 });
  finishDay('2027-01-02', { seconds: 90, helps: 0 });
  expect(useProgress.getState().days['2027-01-02']).toEqual({ seconds: 40, helps: 1 });
});

test('removing a player takes away what was kept for them and nothing else, and never the last one', async () => {
  usePlayers.getState().remove('2');
  // The one who stays keeps their number.
  expect(nameOf(usePlayers.getState().list, '1', sentences.en)).toBe('Player 1');
  await new Promise((done) => { setTimeout(done, 5); });
  expect([...kept.keys()].filter((k) => k.startsWith('player.2.'))).toEqual([]);
  expect(kept.has('progress.v1')).toBe(true);
  usePlayers.getState().remove('1');
  expect(usePlayers.getState().list).toHaveLength(1);
});

test('starting over keeps the settings, and takes off what is no longer earned', () => {
  useProgress.getState().change({ lessMovement: true, music: false });
  usePlayers.getState().dress({ face: 7, frame: 6 });
  useProgress.getState().reset();
  expect(useProgress.getState()).toMatchObject({ level: 1, played: [], settings: { lessMovement: true, music: false } });
  expect(me(usePlayers.getState())).toMatchObject({ face: 0, frame: 0, contest: null, best: [] });
});
