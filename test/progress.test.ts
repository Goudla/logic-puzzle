import { expect, test, vi } from 'vitest';

const kept = new Map<string, string>();
vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async (k: string) => kept.get(k) ?? null, setItem: async (k: string, v: string) => void kept.set(k, v), removeItem: async (k: string) => void kept.delete(k) } }));
const { useProgress } = await import('../src/features/progress');
const { usePlay } = await import('../src/features/play/store');

/** What the first build that reached a phone wrote. */
const first = { level: 27, score: 9120, streak: 4, bestStreak: 11, days: { '2027-01-05': { seconds: 143, helps: 1, placed: [3, 9] } }, seenRules: true, met: ['hint'], settings: { sound: false, vibration: true, patterns: true, noteAround: false, lessMovement: false } };

test('a save from an older version still opens, and what is new starts at its usual value', async () => {
  kept.set('progress.v1', JSON.stringify(first));
  await useProgress.getState().open();
  expect(useProgress.getState()).toMatchObject({ level: 27, score: 9120, bestStreak: 11, run: 0, days: { '2027-01-05': { seconds: 143 } }, settings: { sound: false, music: true, voice: true } });
});

test('a run goes on into the next level, and an old level played again leaves it alone', async () => {
  const play = usePlay.getState;
  const finish = async (n: number) => {
    await play().open({ kind: 'level', n }, 8);
    const { board } = play().session!;
    for (const c of board.solution) if (!board.givens.includes(c)) play().place(c);
    return board.size - board.givens.length;
  };
  const run = await finish(27);
  expect(useProgress.getState()).toMatchObject({ level: 28, run, bestRun: run });
  await finish(5);
  expect(useProgress.getState().run).toBe(run);
  await play().open({ kind: 'level', n: 28 }, 8);
  expect(play().session!.run).toBe(run);
});
