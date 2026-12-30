import { type Unit, colOf, rowOf } from '../../engine/board';
import type { Hint } from '../../engine/session';
import type { Theme } from '../../theme';
import type { HintStage } from './store';

type Need = Pick<Theme, 'words' | 'regions'>;

/** What a hint says. Short enough for an 8 year old, and it always names the place. */
export function hintWords({ words, regions }: Need, size: number, hint: Hint, stage: HintStage): string {
  const { piece, region } = words;
  const name = (u: Unit) => (u.kind === 'region' ? `the ${regions[u.index].name} ${region.one}` : `${u.kind} ${u.index + 1}`);
  const all = (units: readonly Unit[]) => { const n = units.map(name); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`; };
  const at = (cell: number) => `row ${rowOf(size, cell) + 1}, column ${colOf(size, cell) + 1}`;

  if (hint.kind === 'fix')
    return stage === 'where'
      ? 'Something you crossed out needs another look.'
      : hint.cells.length === 1 ? 'This cross is in the wrong place.' : `These ${hint.cells.length} crosses are in the wrong places.`;

  const { idea, units, because, ruleOut } = hint.step;
  const [first, second] = units;
  if (stage === 'where')
    switch (idea) {
      case 1: return `Look at the ${piece.one} in ${at(because[0])}.`;
      case 5: return `Look at ${all(units.slice(0, units.length / 2))} together.`;
      case 6: return `Imagine a ${piece.one} in ${at(because[0])}.`;
      default: return `Look at ${name(first)}.`;
    }
  switch (idea) {
    case 1: return `This ${piece.one} blocks its row, its column, its ${region.one} and every square it touches.`;
    case 2: return `There is only one square left in ${name(first)}, so the ${piece.one} goes there.`;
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
