import type { IconName } from '../../ui/Icon';

export type Helper = 'undo' | 'ruleOut' | 'placeOne' | 'hint';

/** Every helper is free and without limit. They arrive one at a time, so a new player meets one new thing a level. */
export const helpers: readonly { readonly id: Helper; readonly icon: IconName; readonly from: number }[] = [
  { id: 'undo', icon: 'undo', from: 1 },
  { id: 'ruleOut', icon: 'ruleOut', from: 3 },
  { id: 'placeOne', icon: 'placeOne', from: 4 },
  { id: 'hint', icon: 'hint', from: 2 },
];

/** The helper to introduce on this level, if the player hasn't met it yet. */
export const newHelper = (level: number, met: readonly string[]) => helpers.flatMap(({ id, from }) => (id !== 'undo' && from === level && !met.includes(id) ? [id] : []))[0];
