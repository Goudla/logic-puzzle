import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../src/lib/storage', () => ({ load: async () => null, save: async () => undefined, forget: async () => undefined }));
const { usePlay } = await import('../src/features/play/store');
const play = usePlay.getState;

beforeEach(() => play().open({ kind: 'level', n: 12 }, 8));
const right = () => play().session!.board.solution[2];

test('two quick taps place one piece as one act', () => {
  play().tap(right(), { x: 10, y: 10 }, 1000, 1060);
  play().tap(right(), { x: 12, y: 11 }, 1200, 1260);
  expect(play().session).toMatchObject({ run: 1, lives: 3, event: { kind: 'right' } });
  // It is final, so the first tap's cross doesn't come back either.
  play().undo();
  expect(play().session).toMatchObject({ past: [], event: { kind: 'right' } });
});

test('a finger that stays down long still makes a double tap', () => {
  play().tap(right(), undefined, 1000, 1400);
  play().tap(right(), undefined, 1600, 2250);
  expect(play().session!.cells[right()]).toBe('p');
});

test('a double tap on what a hint shows places the piece', () => {
  play().askHint();
  play().tap(right(), undefined, 1000, 1060);
  expect(play().session!.cells[right()]).toBe('.');
  play().tap(right(), undefined, 1200, 1260);
  expect(play().session!.cells[right()]).toBe('p');
});

test('two slow taps cross out and clear', () => {
  play().tap(right(), undefined, 1000, 1060);
  play().tap(right(), undefined, 1500, 1560);
  expect(play().session!.cells[right()]).toBe('.');
});

test('a second tap that slips over the edge still places the first square', () => {
  play().tap(right(), { x: 100, y: 100 }, 1000, 1060);
  play().tap(right() + 1, { x: 107, y: 100 }, 1150, 1210);
  expect(play().session!.cells[right()]).toBe('p');
  expect(play().session!.cells[right() + 1]).toBe('.');
});

test('quick taps on two squares cross out both and cost nothing', () => {
  const [a, b] = [0, 1];
  play().tap(a, { x: 18, y: 18 }, 1000, 1060);
  play().tap(b, { x: 56, y: 18 }, 1120, 1180);
  expect(play().session).toMatchObject({ lives: 3 });
  expect(play().session!.cells.slice(0, 2)).toBe('nn');
});
