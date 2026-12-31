import type { Step } from '../../content/lesson';
import type { Theme } from '../../theme';

/** What the character says at each step. Short enough to read at eight. */
export function stepWords({ says }: Step, { piece, region }: Theme['words']): string {
  switch (says) {
    case 'land': return `Every ${region.one} needs one ${piece.one}. Tap the dashed square twice, quickly, to land it.`;
    case 'region': return `This ${region.one} has its ${piece.one} now, and it wants no other. Tap its other square to cross it out.`;
    case 'lines': return `Only one ${piece.one} in a row, and one in a column. Cross out the rest, across and down.`;
    case 'touch': return `Two ${piece.many} never touch, not even at a corner. Cross out these too.`;
    case 'left': return `Look, only one square is left in this ${region.one}! Tap it twice.`;
    case 'drag': return `This ${piece.one} blocks squares too. Slide your finger over all three.`;
    case 'rest': return `Your turn! Two more ${piece.many} need a place. Tap a square twice to land one.`;
    case 'fresh': return `A new map, all yours. Find a place for every ${piece.one}. If you get stuck, press Hint.`;
  }
}
