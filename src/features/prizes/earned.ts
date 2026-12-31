import { type Goal, type Prize, idOf, prizes } from '../../content/prizes';

/** What a player has done so far. Everything is earned from these, so nothing earned can be lost while they only grow. */
export type Deeds = { readonly levels: number; readonly weeks: number; readonly dailies: number; readonly run: number; readonly contest: number };

/** Days to a full week. They need not follow each other: a missed day keeps its place. */
export const WEEK = 7;

export const isEarned = (goal: Goal, deeds: Deeds) => (Object.keys(goal) as (keyof Goal)[]).every((k) => deeds[k] >= goal[k]!);
export const earned = (deeds: Deeds): Prize[] => prizes.filter((p) => isEarned(p.goal, deeds));

/** What the second set of deeds has earned that the first had not. */
export const gained = (before: Deeds, after: Deeds): Prize[] => earned(after).filter((p) => !isEarned(p.goal, before));

/** The gift at the end of the week the player is in, if there still is one that they don't have. */
export const giftOf = (weeks: number): Prize | undefined => prizes.find((p) => p.goal.weeks === weeks + 1);

export { idOf };
