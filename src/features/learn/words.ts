import type { Step } from '../../content/lesson';
import type { Theme } from '../../theme';

/** What the character says at each step. Short enough to read at eight. */
export function stepWords({ says }: Step, { piece, region }: Theme['words']): string {
  switch (says) {
    case 'land': return `Each ${region.one} gets one ${piece.one}. Tap the dashed square twice, quickly, to put it there.`;
    case 'region': return `This ${region.one} has its ${piece.one} now, and it wants no other. Tap its other square to cross it out.`;
    case 'lines': return `Each row gets one ${piece.one}, and each column too. Tap the marked squares to cross them out.`;
    case 'touch': return `Two ${piece.many} never touch, not even at a corner. Cross out these too.`;
    case 'left': return `Look, only one square is left in this ${region.one}! Tap it twice.`;
    case 'drag': return `The new ${piece.one} blocks its column and its corner. Slide your finger over all three.`;
    case 'rest': return `Your turn! Two more ${piece.many} need a place. Tap a square twice to put one there.`;
    case 'fresh': return `A new map, all yours. Find a place for every ${piece.one}. If you get stuck, press Hint.`;
  }
}

/** Said for a moment when a step is done: the rule it was about. */
export function doneWords({ says }: Step, { piece, region }: Theme['words']): string {
  switch (says) {
    case 'land': case 'left': return `Yes! That is its place.`;
    case 'region': return `Yes! One ${piece.one} in each ${region.one}.`;
    case 'lines': return 'Yes! One in each row, one in each column.';
    case 'touch': return 'Yes! No neighbours.';
    case 'drag': return 'Yes! That is quicker.';
    case 'rest': case 'fresh': return `Every ${piece.one} has its place!`;
  }
}
