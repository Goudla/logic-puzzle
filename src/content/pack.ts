import type { Level } from '../engine/generate';
import type { PlayBoard } from '../engine/level-path';

/** A board as one line of text: size, regions, givens, columns of the solution, level, seed, generator. */
export function pack(b: PlayBoard): string {
  const text = (list: readonly number[]) => list.map((n) => n.toString(36)).join('');
  return [b.size, text(b.regions), b.givens.join('.'), text(b.solution.map((c) => c % b.size)), b.level, b.seed.toString(36), b.generator].join(' ');
}

export function unpack(line: string): PlayBoard {
  const [size, regions, givens, columns, level, seed, generator] = line.split(' ');
  const n = Number(size);
  return {
    size: n,
    regions: [...regions].map((c) => parseInt(c, 36)),
    givens: givens ? givens.split('.').map(Number) : [],
    solution: [...columns].map((c, row) => row * n + parseInt(c, 36)),
    level: Number(level) as Level,
    seed: parseInt(seed, 36),
    generator: Number(generator),
  };
}
