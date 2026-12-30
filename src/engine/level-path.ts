import type { Board } from './board';
import { GENERATOR_VERSION, type Level, generate, gradeOf } from './generate';

/** Everything a board needs to be played. `solution` holds the cell of the piece in each row. */
export type PlayBoard = Board & {
  readonly solution: readonly number[];
  /** The hardest idea it needs, as a level from 1 to 5. */
  readonly level: Level;
  readonly seed: number;
  readonly generator: number;
};

export type Wanted = { readonly size: number; readonly levels: readonly Level[]; readonly given: boolean };

/** Boards this size and smaller keep cells at 44 points on a phone 370 points wide. */
export const PHONE_SIZE = 8;

const FIRST: readonly number[] = [4, 5, 5, 6, 5, 6, 6, 5, 7, 6];
const EARLY: readonly number[] = [6, 7, 6, 7, 7, 6, 7, 6, 7, 8];
const MIDDLE: readonly number[] = [7, 8, 7, 8, 8, 6, 8, 7, 8, 8];
const LATE: readonly number[] = [7, 8, 9, 8, 9, 7, 9, 8, 10, 9];

/** What level `n` of the path should be like. An easier one follows each hard one. */
export function wantedFor(n: number): Wanted {
  const at = (n - 1) % 10;
  if (n <= 10) return { size: FIRST[at], levels: n <= 4 ? [1] : [1, 2], given: true };
  const size = (n <= 30 ? EARLY : n <= 80 ? MIDDLE : LATE)[at];
  if (n >= 40 && at === 9) return { size, levels: [5], given: false };
  if (n >= 15 && (at === 4 || at === 9)) return { size, levels: [4], given: false };
  if (at === 0 || at === 5) return { size, levels: [1, 2], given: false };
  return { size, levels: n <= 20 ? [2] : [2, 3], given: false };
}

export const isHard = (level: Level) => level >= 4;

/** Finds the first good board at or after a seed. `refuse` lets the caller skip boards it has used. */
export function findBoard(wanted: Wanted, firstSeed: number, refuse: (b: PlayBoard) => boolean = () => false): PlayBoard {
  for (let seed = firstSeed; seed < firstSeed + 200_000; seed++) {
    const made = generate(wanted.size, seed);
    if (!made) continue;
    let board: PlayBoard = { size: made.size, regions: made.regions, givens: [], solution: made.solution, level: made.grade.level, seed, generator: GENERATOR_VERSION };
    if (wanted.given) {
      const givens = [made.solution[seed % made.size]];
      const grade = gradeOf({ ...board, givens });
      if (!grade) continue;
      board = { ...board, givens, level: grade.level };
    }
    if (wanted.levels.includes(board.level) && !refuse(board)) return board;
  }
  throw new Error(`no board of size ${wanted.size} and level ${wanted.levels.join(' or ')}`);
}

/** Levels past the shipped list are made on the device. Same number, same board. */
export function makeLevel(n: number, largest: number): PlayBoard {
  const wanted = wantedFor(n);
  const size = Math.min(wanted.size, largest);
  return findBoard({ ...wanted, size }, n * 100_003 + size);
}
