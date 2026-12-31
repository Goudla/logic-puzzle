import { isHard } from '../../engine/level-path';
import type { Session } from '../../engine/session';
import type { Ending, Theme } from '../../theme';

const helped = ({ helps }: Session) => helps.hint + helps.ruleOut + helps.placeOne > 0;

/** No help, no mistakes, and the first go. */
export const flawless = (s: Session) => !s.slips && !s.again && !helped(s);

/** How it went. Another go and a hard board say more than the rest, so they come first. */
export function endingOf(s: Session): Ending {
  if (s.again) return 'again';
  if (isHard(s.board.level)) return 'hard';
  return s.slips ? 'slipped' : helped(s) ? 'clean' : 'alone';
}

/** One true thing about it. */
export function trueThing(s: Session, { piece }: Theme['words']): string {
  const [clean, alone] = [!s.slips, !helped(s)];
  switch (endingOf(s)) {
    case 'again': return 'You had another go, and you did it.';
    case 'hard': return clean && alone ? 'A hard one, with no help and no mistakes.' : clean ? `A hard one, and every ${piece.one} right the first time.` : 'A hard one, and you did it.';
    case 'alone': return 'No help and no mistakes.';
    case 'clean': return `Every ${piece.one} right the first time.`;
    case 'slipped': return alone ? 'You did it all without help.' : `All ${s.board.size} ${piece.many} have their own space.`;
  }
}
