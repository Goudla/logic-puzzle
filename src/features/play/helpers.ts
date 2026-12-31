import type { IconName } from '../../ui/Icon';

export type Helper = 'undo' | 'ruleOut' | 'placeOne' | 'hint';

/** Every helper is free and without limit. They arrive one at a time, so a new player meets one new thing a level. */
export const helpers: readonly { readonly id: Helper; readonly label: string; readonly icon: IconName; readonly from: number; readonly lesson: string }[] = [
  { id: 'undo', label: 'Undo', icon: 'undo', from: 1, lesson: '' },
  { id: 'ruleOut', label: 'Cross 3', icon: 'ruleOut', from: 3, lesson: 'New! Cross 3 crosses out three wrong squares for you. Try it.' },
  { id: 'placeOne', label: 'Find one', icon: 'placeOne', from: 4, lesson: 'New! Find one shows you one right square. Try it.' },
  { id: 'hint', label: 'Hint', icon: 'hint', from: 2, lesson: 'New! Hint shows the next step and says why. Try it.' },
];

/** The helper to introduce on this level, if the player hasn't met it yet. */
export const newHelper = (level: number, met: readonly string[]) => helpers.find((h) => h.lesson && h.from === level && !met.includes(h.id));
