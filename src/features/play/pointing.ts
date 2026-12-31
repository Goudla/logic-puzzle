import { type Hint, type Session, blockedNow } from '../../engine/session';
import type { Pointer } from './Board';

/** What a hint shows on the board. */
export function pointerOf(hint: Hint, session: Session): Pointer {
  if (hint.kind === 'fix') return { lit: hint.cells, look: hint.cells, out: [], gone: [], fix: hint.cells, preview: true };
  const { units, because, ruleOut, place } = hint.step;
  const lit = [...units.flatMap((u) => u.cells), ...because, ...ruleOut, ...(place === undefined ? [] : [place])];
  const gone = blockedNow(session).filter((c) => lit.includes(c) && !ruleOut.includes(c));
  return { lit, look: because, out: ruleOut, gone, place, fix: [], preview: true };
}
