import type { Step } from '../../content/lesson';
import type { Theme } from '../../theme';

/** What the character says at each step. Short enough to read at eight. */
export function stepWords({ says }: Step, { piece, region }: Theme['words'], /** Then a double tap is one press, and placing has its own action. */ reader = false): string {
  switch (says) {
    case 'land': return `Each coloured ${region.one} gets one ${piece.one}. Tap the dashed square twice, quickly, to put it there.`;
    case 'region': return `This ${region.one} has its ${piece.one} now, and it wants no other. Tap its other square to cross it out.`;
    case 'row': return `Each row gets just one ${piece.one}. Cross out the rest of this row.`;
    case 'column': return `Each column gets just one too. Cross out the rest, all the way down.`;
    case 'touch': return `Two ${piece.many} never touch, not even at a corner. Cross out these too.`;
    case 'left': return `Look, only one square is left in this ${region.one}! Tap it twice.`;
    case 'drag': return `The new ${piece.one} blocks three more: two below it, and one at its corner. ${reader ? 'Cross out all three.' : 'Slide your finger over them.'}`;
    case 'rest': if (reader) return `Your turn! Two more ${piece.many} need a place. A double tap crosses a square out. To put a ${piece.one} there, use the action Place a ${piece.one}.`;
      return `Your turn! Two more ${piece.many} need a place. Tap a square twice to put one there.`;
    case 'fresh': return `A new map, all yours. Find a place for every ${piece.one}. If you get stuck, press Hint.`;
  }
}

/** Said for a moment when a step is done: the rule it was about. */
export function doneWords({ says }: Step, { piece, region }: Theme['words']): string {
  switch (says) {
    case 'land': case 'left': return `Yes! That is its place.`;
    case 'region': return `Yes! One ${piece.one} in each ${region.one}.`;
    case 'row': return 'Yes! One in each row.';
    case 'column': return 'Yes! One in each column.';
    case 'touch': return 'Yes! No neighbours.';
    case 'drag': return 'Yes! That is quicker.';
    case 'rest': case 'fresh': return `Every ${piece.one} has its place!`;
  }
}
