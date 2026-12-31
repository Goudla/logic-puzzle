import { colOf, rowOf } from '../../engine/board';
import { type Rule, type Session, clashes } from '../../engine/session';
import type { Theme } from '../../theme';
import type { News } from './Key';

/** Where squares are, for someone who can't see the board. */
export const places = ({ board: { size } }: Session, cells: readonly number[]) => cells.map((c) => `row ${rowOf(size, c) + 1}, column ${colOf(size, c) + 1}`).join('. ');

/** Which line of the key a rule stands on. */
export const lineOf = (rule: Rule) => (rule === 'touch' ? 2 : rule === 'region' ? 1 : 0);

/** Names the rule when the board shows which one it was. Otherwise it only says no, so it gives nothing away. */
export function whyNot(session: Session, { region }: Theme['words']): News {
  const [first] = clashes(session);
  const title = !first ? 'Not here' : first.by[0] === 'touch' ? 'Too close!' : `${first.by[0] === 'region' ? region.One : first.by[0] === 'row' ? 'Row' : 'Column'} taken!`;
  return { title, more: 'Tap Undo', sad: true };
}

/** The same for someone who can't see which rules light up. */
export function brokenRules(session: Session, { piece, region, wrong }: Theme['words']): string {
  const rules = [...new Set(clashes(session).flatMap((c) => c.by))];
  return rules.map((rule) => (rule === 'touch' ? 'Not even corners can touch.' : `This ${rule === 'region' ? region.one : rule} already has a ${piece.one}.`)).join(' ') || `${wrong}.`;
}
