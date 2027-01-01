import { colOf, rowOf } from '../../engine/board';
import { type Rule, type Session, clashes } from '../../engine/session';
import type { Words } from '../../theme';
import type { Sentences } from '../../words';
import type { News } from './Key';

/** Where squares are, for someone who can't see the board. */
export const places = ({ board: { size } }: Session, cells: readonly number[], { board }: Sentences) => cells.map((c) => board.at(rowOf(size, c) + 1, colOf(size, c) + 1)).join('. ');

/** A run that has been told in words. When a shorter one breaks, nobody misses it. */
export const SEEN_RUN = 2;

/** Which line of the key a rule stands on. */
export const lineOf = (rule: Rule) => (rule === 'touch' ? 2 : rule === 'region' ? 1 : 0);

/** Names the rule when the board shows which one it was. Otherwise it only says no, so it gives nothing away. */
export function whyNot(session: Session, { regionTaken }: Words, { playing }: Sentences, /** Undo is there and has one left for this. */ canUndo: boolean, /** There is no line under the helpers to say what became of the run. */ alone = false): News {
  const rule = clashes(session)[0]?.by[0];
  const { event } = session;
  const over = event.kind === 'wrong' && event.broke >= SEEN_RUN;
  const title = !rule ? playing.notHere : { touch: playing.tooClose, region: regionTaken, row: playing.rowTaken, column: playing.columnTaken }[rule];
  return { title, more: over && (alone || !canUndo) ? playing.runOver : canUndo ? playing.tapUndo : undefined, sad: true };
}

/** The same for someone who can't see which rules light up. */
export function brokenRules(session: Session, { broken, wrong }: Words): string {
  const rules = [...new Set(clashes(session).flatMap((c) => c.by))];
  return rules.map((rule) => broken[rule]).join(' ') || wrong;
}
