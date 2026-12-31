import type { Goal } from '../../content/prizes';
import type { Theme } from '../../theme';
import type { Deeds } from './earned';

const what: Readonly<Record<keyof Deeds, (n: number, piece: Theme['words']['piece']) => string>> = {
  levels: (n) => `Win ${n} levels`,
  weeks: (n) => (n === 1 ? 'Fill your week once' : `Fill your week ${n} times`),
  dailies: (n) => `Do ${n} daily boards`,
  run: (n, { many }) => `Get ${n} ${many} right in a row`,
  contest: (n) => `Get ${n} points in one contest`,
};

/** What to do for something, and how far along a player is. */
export function goalOf(goal: Goal, deeds: Deeds, piece: Theme['words']['piece']): { todo: string; have: number; need: number } {
  const [k] = Object.keys(goal) as (keyof Deeds)[];
  if (!k) return { todo: '', have: 0, need: 0 };
  return { todo: what[k](goal[k]!, piece), have: Math.min(deeds[k], goal[k]!), need: goal[k]! };
}
