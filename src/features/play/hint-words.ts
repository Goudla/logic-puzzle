import type { Unit } from '../../engine/board';
import type { Hint } from '../../engine/session';
import type { Theme } from '../../theme';

type Need = Pick<Theme, 'words' | 'regions'>;

export const unitName = ({ words, regions }: Need, u: Unit) => (u.kind === 'region' ? `the ${regions[u.index].name} ${words.region.one}` : `${u.kind} ${u.index + 1}`);

/** What a hint says. Short enough for an 8 year old, and it always names the place. */
export function hintWords(theme: Need, hint: Hint): string {
  const { piece, region } = theme.words;
  const name = (u: Unit) => unitName(theme, u);
  const all = (units: readonly Unit[]) => { const n = units.map(name); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`; };

  if (hint.kind === 'fix')
    return hint.cells.length === 1 ? 'This cross is in the wrong place.' : `These ${hint.cells.length} crosses are in the wrong places.`;

  const { idea, units, ruleOut } = hint.step;
  const [first, second] = units;
  switch (idea) {
    case 1: return `This ${piece.one} blocks its row, its column, its ${region.one} and every square it touches.`;
    case 2: return first.cells.length === 1 ? `${capital(name(first))} has just one square, so its ${piece.one} goes there.` : `There is only one square left in ${name(first)}, so the ${piece.one} goes there.`;
    case 3: return `The ${piece.one} of ${name(first)} has to be in ${name(second)}, so the rest of ${name(second)} is out.`;
    case 4: return `Whichever square ${name(first)} uses, it blocks ${ruleOut.length === 1 ? 'this one' : 'these'}.`;
    case 5: {
      const half = units.length / 2;
      return `${capital(all(units.slice(0, half)))} fill up ${all(units.slice(half))}, so nothing else fits there.`;
    }
    case 6: return `That would leave ${name(first)} with no square at all, so it can't go there.`;
  }
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What the button under the board offers to do. */
export function hintButton({ words }: Need, hint: Hint): string {
  if (hint.kind === 'fix') return hint.cells.length === 1 ? 'Clear it' : 'Clear them';
  if (hint.step.place !== undefined) return `Place the ${words.piece.one}`;
  return hint.step.ruleOut.length === 1 ? 'Cross it out' : 'Cross them out';
}
