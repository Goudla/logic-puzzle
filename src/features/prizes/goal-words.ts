import type { Goal } from '../../content/prizes';
import type { Words } from '../../theme';
import type { Sentences } from '../../words';
import type { Deeds } from './earned';

/** What to do for something, and how far along a player is. */
export function goalOf(goal: Goal, deeds: Deeds, { you: { goals } }: Sentences, { run }: Words): { todo: string; have: number; need: number } {
  const [k] = Object.keys(goal) as (keyof Deeds)[];
  if (!k) return { todo: '', have: 0, need: 0 };
  const need = goal[k]!;
  return { todo: (k === 'run' ? run : goals[k])(need), have: Math.min(deeds[k], need), need };
}
