import type { Board } from './board';
import { GENERATOR_VERSION, type Level, effortOf, generate, gradeOf } from './generate';

/** Everything a board needs to be played. `solution` holds the cell of the piece in each row. */
export type PlayBoard = Board & {
  readonly solution: readonly number[];
  /** The hardest idea it needs, as a level from 1 to 5. */
  readonly level: Level;
  readonly seed: number;
  readonly generator: number;
};

export type Wanted = {
  readonly size: number;
  readonly levels: readonly Level[];
  /** The most effort a board may take from nothing. One that takes more starts with a piece in place. */
  readonly alone: number;
};

/** Boards this size and smaller keep cells at 44 points on a phone 370 points wide. */
export const PHONE_SIZE = 8;

const FIRST: readonly number[] = [4, 5, 5, 6, 5, 6, 6, 5, 7, 6];
const EARLY: readonly number[] = [6, 7, 6, 7, 7, 6, 7, 6, 7, 8];
const MIDDLE: readonly number[] = [7, 8, 7, 8, 8, 6, 8, 7, 8, 8];
const LATE: readonly number[] = [7, 8, 9, 8, 9, 7, 9, 8, 10, 9];

/** While a player learns the rules every board starts with a piece. After that they are trusted with a little more on every level, so only the hardest still do, and in the end none. */
export const LEARNING = 4;
const TRUST = 1.5;
const trusted = (n: number) => (n <= LEARNING ? 0 : n * TRUST);

/** What level `n` of the path should be like. An easier one follows each hard one. */
export function wantedFor(n: number): Wanted {
  const at = (n - 1) % 10;
  const alone = trusted(n);
  if (n <= 10) return { size: FIRST[at], levels: n <= LEARNING ? [1] : [1, 2], alone };
  const size = (n <= 30 ? EARLY : n <= 80 ? MIDDLE : LATE)[at];
  if (n >= 40 && at === 9) return { size, levels: [5], alone };
  if (n >= 15 && (at === 4 || at === 9)) return { size, levels: [4], alone };
  if (at === 0 || at === 5) return { size, levels: [1, 2], alone };
  return { size, levels: n <= 20 ? [2] : [2, 3], alone };
}

/** How much larger the boards have to be, on average over ten levels, before it is worth asking. */
const LARGER = 0.6;
/** How far ahead on the path the boards are clearly larger than from level `n` on, or null if they don't grow any more on this screen. Whole tens, so the hard ones keep their places. */
export function further(n: number, ahead: number, largest: number): number | null {
  const average = (by: number) => Array.from({ length: 10 }, (_, i) => Math.min(largest, wantedFor(n + by + i).size)).reduce((a, b) => a + b) / 10;
  const now = average(ahead);
  for (let by = ahead + 10; by <= ahead + 80; by += 10) if (average(by) >= now + LARGER) return by;
  return null;
}

export const isHard = (level: Level) => level >= 4;

/** Finds the first good board at or after a seed. `refuse` lets the caller skip boards it has used. */
export function findBoard(wanted: Wanted, firstSeed: number, refuse: (b: PlayBoard) => boolean = () => false): PlayBoard {
  for (let seed = firstSeed; seed < firstSeed + 200_000; seed++) {
    const made = generate(wanted.size, seed);
    if (!made) continue;
    let board: PlayBoard = { size: made.size, regions: made.regions, givens: [], solution: made.solution, level: made.grade.level, seed, generator: GENERATOR_VERSION };
    const effort = effortOf(made.grade);
    if (effort > wanted.alone) {
      const givens = [made.solution[seed % made.size]];
      const grade = gradeOf({ ...board, givens });
      // A piece in place that saves next to nothing is no help.
      if (!grade || effortOf(grade) > effort * 0.67) continue;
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
