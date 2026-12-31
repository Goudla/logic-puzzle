import type { Unit, Words } from './types';

type Nouns = { readonly piece: string; readonly pieces: string; readonly region: string; readonly lands: string; readonly life: string; readonly lives: string; readonly regions: readonly string[] };
/** What a theme says in its own way. */
type Own = Pick<Words, 'app' | 'title' | 'credits' | 'wrong' | 'outOfLives' | 'lastLife' | 'tidy' | 'party' | 'hard' | 'praise' | 'won' | 'prizes'> & { readonly share: Words['share'] };

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const and = (all: readonly string[]) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);

/** English hardly bends its words, so one set of sentences serves every theme. Other languages are written out in full. */
export function english({ piece, pieces, region, lands, life, lives, regions }: Nouns, own: Own): Words {
  const unit = (u: Unit) => (u.kind === 'region' ? `the ${regions[u.index]} ${region}` : `${u.kind} ${u.index + 1}`);
  const points = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`;
  const cramped = (name: string) => `With a ${piece} here, the bright ${name} has no room for its own.`;
  return {
    needs: { title: `A ${piece} needs`, rules: ['its own row and column', `its own ${region}`, 'no neighbours, corners too'] },
    regions,
    regionsDone: (n, all) => `${n} of ${all} ${lands}`,
    piece,
    noPiece: `crossed out, no ${piece} here`,
    goesHere: `the ${piece} goes here`,
    place: `Place a ${piece}`,
    placeIt: `Place the ${piece}`,
    placed: `${capital(piece)} placed`,
    placedAt: (where) => `${capital(piece)} on ${where}`,
    regionTaken: `${capital(region)} taken!`,
    broken: { row: `This row already has a ${piece}.`, column: `This column already has a ${piece}.`, region: `This ${region} already has a ${piece}.`, touch: 'Not even corners can touch.' },
    undoIt: `Tap Undo to get your ${life} back.`,
    how: `Tap to cross out. Double tap for a ${piece}.`,
    howSpoken: `Double tap crosses out. The action Place a ${piece} puts one there.`,
    truths: {
      again: 'You had another go, and you did it.', hard: 'A hard one, and you did it.', hardClean: `A hard one, and every ${piece} right the first time.`, hardAlone: 'A hard one, with no help and no mistakes.',
      alone: 'No help and no mistakes.', clean: `Every ${piece} right the first time.`, slippedAlone: 'You did it all without help.', slipped: (n) => `All ${n} ${pieces} have their own space.`,
    },
    hints: {
      unit,
      blocks: `This ${piece} blocks its row, its column, its ${region} and every square it touches.`,
      only: (u) => `${capital(unit(u))} has just one square, so its ${piece} goes there.`,
      last: (u) => `There is only one square left in ${unit(u)}, so the ${piece} goes there.`,
      inside: (inner, outer) => `The ${piece} of ${unit(inner)} has to be in ${unit(outer)}, so the rest of ${unit(outer)} is out.`,
      either: (u, blocked) => `Whichever square ${unit(u)} uses, it blocks ${blocked === 1 ? 'this one' : 'these'}.`,
      fill: (these, those) => `${capital(and(these.map(unit)))} fill up ${and(those.map(unit))}, so nothing else fits there.`,
      empties: (u) => `That would leave ${unit(u)} with no square at all, so it can't go there.`,
    },
    lesson: {
      steps: {
        land: `Each coloured ${region} gets one ${piece}. Tap the dashed square twice, quickly, to put it there.`,
        region: `This ${region} has its ${piece} now, and it wants no other. Tap its other square to cross it out.`,
        row: `Each row gets just one ${piece}. Cross out the rest of this row.`,
        column: 'Each column gets just one too. Cross out the rest, all the way down.',
        touch: `Two ${pieces} never touch, not even at a corner. Cross out these too.`,
        left: `Look, only one square is left in this ${region}! Tap it twice.`,
        drag: `The new ${piece} blocks three more: two below it, and one at its corner. Slide your finger over them.`,
        rest: `Your turn! Two more ${pieces} need a place. Tap a square twice to put one there.`,
        fresh: `A new map, all yours. Find a place for every ${piece}. If you get stuck, press Hint.`,
      },
      spoken: {
        drag: `The new ${piece} blocks three more: two below it, and one at its corner. Cross out all three.`,
        rest: `Your turn! Two more ${pieces} need a place. A double tap crosses a square out. To put a ${piece} there, use the action Place a ${piece}.`,
      },
      done: { land: 'Yes! That is its place.', left: 'Yes! That is its place.', region: `Yes! One ${piece} in each ${region}.`, row: 'Yes! One in each row.', column: 'Yes! One in each column.', touch: 'Yes! No neighbours.', drag: 'Yes! That is quicker.', rest: `Every ${piece} has its place!`, fresh: `Every ${piece} has its place!` },
      over: `You know it all! Now a ${piece} in the wrong place costs a ${life}. You have three:`,
      cramped: { row: cramped('row'), column: cramped('column'), region: cramped(region) },
    },
    contest: {
      win: `Win levels. Each ${life} left is a point.`,
      grows: `Win a level, and each ${life} is worth more next time. Run out or start again, and it is worth less.`,
      growsSpoken: (most) => `Each win makes a ${life} worth more, from times 1 up to times ${most}`,
      sum: `3 ${lives}, times 1, is 3 points`,
      next: (n) => `Next win: each ${life} is ${points(n)}.`,
      nextSpoken: (n, most) => `On your next win, each ${life} is worth ${points(n)}. The most is ${most}`,
      earned: (left, times, n) => `${left} ${left === 1 ? life : lives} left, times ${times}: ${n} contest ${n === 1 ? 'point' : 'points'}.`,
    },
    noises: `${capital(piece)} noises`,
    run: (n) => `Get ${n} ${pieces} right in a row`,
    ...own,
  };
}
