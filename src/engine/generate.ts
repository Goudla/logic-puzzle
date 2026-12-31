import { type Board, isConnected, sideNeighbours } from './board';
import { findSolutions } from './exhaustive';
import { type Idea, solveByIdeas } from './ideas';

/** 2: region numbers are shuffled, so a region's colour says nothing about the row of its piece. */
export const GENERATOR_VERSION = 2;

export type Level = 1 | 2 | 3 | 4 | 5;
export type Grade = { readonly level: Level; readonly ideaCounts: Readonly<Record<Idea, number>>; readonly steps: number };
export type GradedBoard = Board & { readonly seed: number; readonly generator: number; readonly solution: readonly number[]; readonly grade: Grade };

/** Small seeded random source (mulberry32), so a seed always gives the same board. */
export function randomFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One board from one seed, or null when that seed does not lead to a good one. */
export function generate(size: number, seed: number): GradedBoard | null {
  const random = randomFrom(seed);
  const solution = randomLayout(size, random);
  const regions = growRegions(size, solution, random);
  if (!settle(size, regions, solution, random)) return null;
  const names = shuffled(solution.map((_, i) => i), random);
  const board: Board = { size, regions: regions.map((r) => names[r]), givens: [] };
  const grade = gradeOf(board);
  if (!grade) return null;
  if (grade.level === 1 && !solveByIdeas(board, 2).steps.length) return null;
  return { ...board, seed, generator: GENERATOR_VERSION, solution, grade };
}

export function gradeOf(board: Board): Grade | null {
  for (const level of [1, 2, 3, 4, 5] as const) {
    const run = solveByIdeas(board, (level + 1) as Idea);
    if (!run.solved) continue;
    const ideaCounts: Record<Idea, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const s of run.steps) ideaCounts[s.idea]++;
    return { level, ideaCounts, steps: run.steps.length };
  }
  return null;
}

/** What one step of each idea costs someone who has just learned it. */
const COST: Readonly<Record<Idea, number>> = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 5, 6: 8 };

/** How much thinking a whole board takes: every step the solver needed, the harder ideas counting for more. */
export const effortOf = ({ ideaCounts }: Grade): number => ([1, 2, 3, 4, 5, 6] as const).reduce((sum, idea) => sum + ideaCounts[idea] * COST[idea], 0);

function randomLayout(size: number, random: () => number): number[] {
  for (;;) {
    const columns = shuffled(Array.from({ length: size }, (_, i) => i), random);
    if (columns.every((c, r) => r === 0 || Math.abs(c - columns[r - 1]) > 1)) return columns.map((c, r) => r * size + c);
  }
}

function growRegions(size: number, solution: readonly number[], random: () => number): number[] {
  const regions: number[] = Array(size * size).fill(-1);
  solution.forEach((cell, region) => (regions[cell] = region));
  const appetite = solution.map(() => 0.25 + random());
  let empty = size * size - size;
  while (empty > 0) {
    const options: { cell: number; region: number; weight: number }[] = [];
    regions.forEach((r, cell) => {
      if (r !== -1) return;
      for (const n of sideNeighbours(size, cell)) if (regions[n] !== -1) options.push({ cell, region: regions[n], weight: appetite[regions[n]] });
    });
    let roll = random() * options.reduce((sum, o) => sum + o.weight, 0);
    const pick = options.find((o) => (roll -= o.weight) <= 0) ?? options[options.length - 1];
    regions[pick.cell] = pick.region;
    empty--;
  }
  return regions;
}

/** Moves border cells until the layout we picked is the only solution. */
function settle(size: number, regions: number[], solution: readonly number[], random: () => number): boolean {
  for (let turn = 0; turn < 60; turn++) {
    const other = findSolutions({ size, regions }, 2).find((s) => s.some((c, r) => c !== solution[r]));
    if (!other) return true;
    // Handing one of its cells to the region next door gives that region two pieces, so the other solution dies.
    const moves = other
      .filter((c, r) => c !== solution[r])
      .flatMap((cell) => sideNeighbours(size, cell).map((n) => ({ cell, to: regions[n] })))
      .filter(({ cell, to }) => to !== regions[cell] && isConnected(size, regions.flatMap((r, i) => (r === regions[cell] && i !== cell ? [i] : []))));
    if (!moves.length) return false;
    const move = moves[Math.floor(random() * moves.length)];
    regions[move.cell] = move.to;
  }
  return false;
}

function shuffled<T>(items: T[], random: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
