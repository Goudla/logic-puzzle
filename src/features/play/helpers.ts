import type { IconName } from '../../ui/Icon';

export type Helper = 'undo' | 'ruleOut' | 'placeOne' | 'hint';

/** The level that brings Undo. It stays out of sight till then, because a mistake is worth a thought first. */
export const UNDO_FROM = 30;

/** Every helper is free, and none ever waits or costs anything. They arrive one at a time, so a new player meets one new thing a level. */
export const helpers: readonly { readonly id: Helper; readonly icon: IconName; readonly from: number }[] = [
  { id: 'undo', icon: 'undo', from: UNDO_FROM },
  { id: 'ruleOut', icon: 'ruleOut', from: 3 },
  { id: 'placeOne', icon: 'placeOne', from: 4 },
  { id: 'hint', icon: 'hint', from: 2 },
];

/** The helper to introduce on this level, if the player hasn't met it yet. */
export const newHelper = (level: number, met: readonly string[]): Exclude<Helper, 'undo'> | undefined => helpers.flatMap(({ id, from }) => (id !== 'undo' && from === level && !met.includes(id) ? [id] : []))[0];
