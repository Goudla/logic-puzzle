import { beforeEach, describe, expect, test, vi } from 'vitest';
import { levelBoard } from '../src/content/boards';
import { isPiece } from '../src/engine/session';

vi.mock('../src/lib/storage', () => ({ load: async () => null, save: async () => undefined, forget: async () => undefined }));
const { usePlay } = await import('../src/features/play/store');
const { useProgress } = await import('../src/features/progress');
const play = usePlay.getState;

/** How a real hand taps: the finger stays down for 70 ms, and `gap` is how long it was off the glass before. */
type Tap = { readonly x: number; readonly y: number; readonly gap: number };
const DOWN = 70;
const WIDTH = 360;

describe.each([5, 10])('on a board %i squares wide', (size) => {
  const level = Array.from({ length: 200 }, (_, i) => i + 1).find((n) => levelBoard(n, 10)!.size === size)!;
  const side = WIDTH / size;
  let clock = 0;
  beforeEach(async () => { useProgress.getState().change({ slowerTaps: false }); await play().open({ kind: 'level', n: level }, 10); clock = 10_000; });
  const cellAt = ({ x, y }: { x: number; y: number }) => Math.floor(y / side) * size + Math.floor(x / side);
  const tap = (taps: readonly Tap[]) => { for (const { x, y, gap } of taps) { const down = clock + gap; clock = down + DOWN; play().tap(cellAt({ x, y }), { x, y }, down, clock); } };
  const session = () => play().session!;
  const before = () => [...session().cells].filter(isPiece).length;
  /** Nothing was placed, neither right nor wrong, and no life was lost. */
  const nothingPlaced = (pieces: number) => { expect(before()).toBe(pieces); expect(session().cells).not.toContain('w'); expect(session().lives).toBe(3); };
  /** The middle of an empty square that no piece belongs in, with empty squares to its right, so that a slip would cost a life. */
  const wrong = () => { const { cells, board } = session(); const i = [...cells].findIndex((c, k) => c === '.' && k % size < size - 2 && [0, 1, 2].every((d) => cells[k + d] === '.' && !board.solution.includes(k + d))); return { i, x: ((i % size) + 0.5) * side, y: (Math.floor(i / size) + 0.5) * side }; };
  const right = () => { const { cells, board } = session(); const i = board.solution.find((c) => cells[c] === '.')!; return { i, x: ((i % size) + 0.5) * side, y: (Math.floor(i / size) + 0.5) * side }; };

  test.each([260, 300, 350, 400, 500, 600, 700, 800, 900])('a cross that is taken back after %i ms is only taken back', (gap) => {
    const [{ i, x, y }, pieces] = [wrong(), before()];
    tap([{ x, y, gap: 2000 }, { x: x + 3, y: y - 2, gap }]);
    nothingPlaced(pieces);
    expect(session().cells[i]).toBe('.');
  });

  test.each([120, 200, 300, 500])('nor does one more tap %i ms after that place anything', (gap) => {
    const [{ x, y }, pieces] = [wrong(), before()];
    tap([{ x, y, gap: 2000 }, { x, y, gap: 400 }, { x, y, gap }]);
    nothingPlaced(pieces);
  });

  test.each([80, 120, 180, 250, 320, 500])('neighbours that are crossed out every %i ms all get their cross', (gap) => {
    const [{ i, x, y }, pieces] = [wrong(), before()];
    tap([0, 1, 2].map((k) => ({ x: x + k * side, y: y + k, gap: k ? gap : 2000 })));
    nothingPlaced(pieces);
    expect(session().cells.slice(i, i + 3)).toBe('nnn');
  });

  test.each([120, 180, 250, 320, 600])('two neighbours touched 12 points apart across their edge, %i ms apart, are two crosses', (gap) => {
    const [{ i, x, y }, pieces] = [wrong(), before()];
    tap([{ x: x + side / 2 - 6, y, gap: 2000 }, { x: x + side / 2 + 6, y, gap }]);
    nothingPlaced(pieces);
    expect(session().cells.slice(i, i + 2)).toBe('nn');
  });

  test.each([120, 180, 250])('a tap meant for the next square that lands 26 points on in the same one, %i ms later, places nothing', (gap) => {
    const [{ x, y }, pieces] = [wrong(), before()];
    tap([{ x: x - 13, y, gap: 2000 }, { x: x + 13, y, gap }]);
    nothingPlaced(pieces);
  });

  test.each([200, 240])('in the middle of crossing out, a second tap on one after %i ms is no pair', (gap) => {
    const [{ x, y }, pieces] = [wrong(), before()];
    tap([{ x, y, gap: 2000 }, { x: x + side, y, gap: 250 }, { x: x + side, y, gap }]);
    nothingPlaced(pieces);
  });

  test('a drag that starts right after a tap, and a tap right after a drag, only cross out', () => {
    const [{ i, x, y }, pieces] = [wrong(), before()];
    tap([{ x, y, gap: 2000 }]);
    play().note([i, i + 1, i + 2], true);
    tap([{ x, y, gap: 90 }]);
    nothingPlaced(pieces);
  });

  test.each([30, 60, 90, 120, 150, 180, 210, 240])('a real pair with %i ms between places a piece, also with an unsteady finger', (gap) => {
    const [{ i, x, y }, pieces] = [right(), before()];
    tap([{ x, y, gap: 2000 }, { x: x + 7, y: y - 6, gap }]);
    expect(session().cells[i]).toBe('p');
    expect(before()).toBe(pieces + 1);
  });

  test.each([60, 120, 170])('so does one with %i ms between right after a cross somewhere else', (gap) => {
    const [{ x, y }, place] = [wrong(), right()];
    tap([{ x, y, gap: 2000 }, { x: place.x, y: place.y, gap: 400 }, { x: place.x + 4, y: place.y, gap }]);
    expect(session().cells[place.i]).toBe('p');
  });

  test.each([80, 150])('so does one whose second tap slips 7 points over the edge after %i ms', (gap) => {
    const { i, x, y } = right();
    const way = i % size < size - 1 ? 1 : -1;
    tap([{ x: x + way * (side / 2 - 3), y, gap: 2000 }, { x: x + way * (side / 2 + 4), y, gap }]);
    expect(session().cells[i]).toBe('p');
  });

  test('with slower double taps switched on, a pair may take half a second, and a cross taken back later than that is only taken back', () => {
    useProgress.getState().change({ slowerTaps: true });
    const [{ x, y }, pieces] = [wrong(), before()];
    for (const gap of [520, 700, 900]) { tap([{ x, y, gap: 2000 }, { x, y, gap }]); nothingPlaced(pieces); }
    const place = right();
    tap([{ x: place.x, y: place.y, gap: 2000 }, { x: place.x, y: place.y, gap: 450 }]);
    expect(session().cells[place.i]).toBe('p');
  });
});

test('a switch that the lesson once turned on by itself is off again, and one the player turns on stays on', async () => {
  const kept = { sound: true, music: true, voice: true, vibration: true, patterns: true, noteAround: false, lessMovement: false, bigger: true };
  const { Saved } = await import('../src/features/progress');
  const old = { level: 3, score: 0, streak: 0, bestStreak: 0, days: {}, played: [], seenRules: true };
  expect(Saved.parse({ ...old, settings: { ...kept, slowTaps: true } }).settings.slowerTaps).toBe(false);
  expect(Saved.parse({ ...old, settings: { ...kept, slowerTaps: true } }).settings.slowerTaps).toBe(true);
});
