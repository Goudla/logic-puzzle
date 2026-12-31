import type { Goal } from '../../content/prizes';
import type { Deeds } from './earned';

const units: Readonly<Record<keyof Deeds, string>> = { levels: 'levels', weeks: 'full weeks', dailies: 'dailies', run: 'right in a row', contest: 'contest points' };

/** How far a player is, and what it takes: "3 of 8 levels". */
export const goalWords = (goal: Goal, deeds: Deeds): string => (Object.keys(goal) as (keyof Deeds)[]).map((k) => `${Math.min(deeds[k], goal[k]!)} of ${goal[k]} ${units[k]}`).join(', ');
