import { expect, test } from 'vitest';
import { lesson } from '../src/content/lesson';
import { findSolutions } from '../src/engine/exhaustive';
import { sightLines } from '../src/engine/board';
import { starved } from '../src/engine/session';
import { type Lesson, begin, crossOut, forgive, howFar, isDone, land, next, stepOf } from '../src/features/learn/lesson';

const doStep = (l: Lesson): Lesson => {
  const step = stepOf(l);
  if (step.kind === 'place') return land(l, step.cell);
  if (step.kind === 'cross') return crossOut(l, step.cells, true);
  return l.session.board.solution.reduce((at, c) => land(at, c), l);
};

test('both boards have one answer', () => {
  for (const { board } of lesson) expect(findSolutions(board)).toEqual([board.solution]);
});

test('every square a step crosses out is one that its piece blocks', () => {
  const { board, steps } = lesson[0];
  const sees = sightLines(board);
  for (const s of steps) if (s.kind === 'cross') for (const c of s.cells) expect(sees[s.by].has(c)).toBe(true);
});

test('the steps follow each other to the end', () => {
  let l: Lesson | null = begin();
  let seen = 0;
  while (l) {
    expect(howFar(l).at).toBe(seen++);
    expect(isDone(l)).toBe(false);
    const after: Lesson = doStep(l);
    expect(isDone(after)).toBe(true);
    l = next(after);
  }
  expect(seen).toBe(howFar(begin()).of);
});

test('only the squares a step is about can be used', () => {
  const l = begin();
  expect(land(l, 5)).toEqual({ ...l, astray: 1 });
  expect(crossOut(l, [5], true)).toEqual({ ...l, astray: 1 });
  expect(crossOut(l, [1], true)).toMatchObject({ half: true, session: l.session });
  const second = next(land(l, 1))!;
  expect(land(second, 0).session).toBe(second.session);
  expect(crossOut(second, [0, 2, 3], true).session.cells).toBe('np..............');
});

test('a wrong try costs nothing and goes away', () => {
  let l = begin();
  while (stepOf(l).kind !== 'alone') l = next(doStep(l))!;
  const wrong = land(l, 12);
  expect(wrong).toMatchObject({ slip: true, session: { event: { kind: 'wrong' } } });
  expect(starved(l.session, 12)).toMatchObject({ kind: 'row', index: 2 });
  expect(forgive(wrong).session).toMatchObject({ cells: l.session.cells, lives: 3 });
  // Trying again at once is fine too.
  expect(land(wrong, 8)).toMatchObject({ slip: false, session: { lives: 3 } });
});
