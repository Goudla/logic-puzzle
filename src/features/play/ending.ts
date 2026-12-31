import { isHard } from '../../engine/level-path';
import type { Session } from '../../engine/session';
import type { Ending, Words } from '../../theme';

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
export function trueThing(s: Session, { truths }: Words): string {
  const [clean, alone] = [!s.slips, !helped(s)];
  const ending = endingOf(s);
  if (ending === 'hard') return clean ? (alone ? truths.hardAlone : truths.hardClean) : truths.hard;
  if (ending === 'slipped') return alone ? truths.slippedAlone : truths.slipped(s.board.size);
  return truths[ending];
}
