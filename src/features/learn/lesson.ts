import { type Step, lesson } from '../../content/lesson';
import { type Session, note, place, start, undo } from '../../engine/session';

/** Where a player is in the lesson. Plain data, so every step can be tested without a screen. */
export type Lesson = {
  readonly board: number;
  readonly step: number;
  readonly session: Session;
  /** The last try was wrong. It costs nothing, and goes away with the next touch. */
  readonly slip: boolean;
  /** One tap where it takes two. */
  readonly half: boolean;
  /** Touches on squares that this step isn't about. */
  readonly astray: number;
};

export const begin = (): Lesson => ({ board: 0, step: 0, session: start(lesson[0].board), slip: false, half: false, astray: 0 });
export const stepOf = (l: Lesson): Step => lesson[l.board].steps[l.step];

/** Steps before this one, and all there are. */
export function howFar({ board, step }: Lesson): { at: number; of: number } {
  const counts = lesson.map((part) => part.steps.length);
  return { at: counts.slice(0, board).reduce((a, b) => a + b, 0) + step, of: counts.reduce((a, b) => a + b, 0) };
}

export function isDone(l: Lesson): boolean {
  const step = stepOf(l);
  const { cells, status } = l.session;
  return step.kind === 'alone' ? status === 'won' : step.kind === 'place' ? cells[step.cell] === 'p' : step.cells.every((c) => cells[c] !== '.');
}

/** The step after a finished one, or null after the last. */
export function next(l: Lesson): Lesson | null {
  if (l.step + 1 < lesson[l.board].steps.length) return { ...l, step: l.step + 1, half: false, astray: 0 };
  return l.board + 1 < lesson.length ? { ...begin(), board: l.board + 1, session: start(lesson[l.board + 1].board) } : null;
}

/** Takes a wrong try back, as often as it takes. */
export const forgive = (l: Lesson): Lesson => (l.slip ? { ...l, session: undo({ ...l.session, undos: 1 }), slip: false } : l);

const stray = (l: Lesson): Lesson => ({ ...l, half: false, astray: l.astray + 1 });

export function crossOut(before: Lesson, cells: readonly number[], on: boolean): Lesson {
  const l = forgive(before);
  const step = stepOf(l);
  if (step.kind === 'place') return cells.length === 1 && cells[0] === step.cell ? { ...l, half: true, astray: 0 } : stray(l);
  if (step.kind === 'alone') return { ...l, session: note(l.session, cells, on) };
  const meant = cells.filter((c) => step.cells.includes(c));
  return !meant.length ? stray(l) : on ? { ...l, session: note(l.session, meant, true), astray: 0 } : l;
}

export function land(before: Lesson, cell: number): Lesson {
  const l = forgive(before);
  const step = stepOf(l);
  if (step.kind === 'cross' || (step.kind === 'place' && step.cell !== cell)) return stray(l);
  const session = place(l.session, cell);
  return session === l.session ? l : { ...l, session, slip: session.event.kind === 'wrong', half: false, astray: 0 };
}
