import type { Hint } from '../../engine/session';
import type { Words } from '../../theme';
import type { Sentences } from '../../words';

/** What a hint says: the sentence for its idea, about its own rows, columns and regions. */
export function hintWords(hint: Hint, { hints }: Words, { helpers }: Sentences): string {
  if (hint.kind === 'fix') return helpers.wrongCrosses(hint.cells.length);
  const { idea, units, ruleOut } = hint.step;
  const [first, second] = units;
  switch (idea) {
    case 1: return hints.blocks;
    case 2: return first.cells.length === 1 ? hints.only(first) : hints.last(first);
    case 3: return hints.inside(first, second);
    case 4: return hints.either(first, ruleOut.length);
    case 5: return hints.fill(units.slice(0, units.length / 2), units.slice(units.length / 2));
    case 6: return hints.empties(first);
  }
}

/** What the button under the board offers to do. */
export function hintButton(hint: Hint, { placeIt }: Words, { helpers }: Sentences): string {
  if (hint.kind === 'fix') return helpers.clear(hint.cells.length);
  return hint.step.place !== undefined ? placeIt : helpers.cross(hint.step.ruleOut.length);
}
