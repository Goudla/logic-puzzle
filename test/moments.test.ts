import { expect, test } from 'vitest';
import { levelBoard } from '../src/content/boards';
import * as game from '../src/engine/session';
import { motion } from '../src/ui/motion';

const board = levelBoard(16, 8);
const right = board.solution.filter((c) => !board.givens.includes(c));

test('half-way comes once on a board, with a piece of the player’s own', () => {
  for (const n of [1, 12, 16, 89]) {
    const b = levelBoard(n, 10);
    let s = game.start(b);
    const at: number[] = [];
    for (const c of b.solution) { s = game.place(s, c); if (game.isHalfway(s)) at.push(game.piecesOf(s).length); }
    expect(at).toEqual(b.givens.length < Math.ceil(b.size / 2) ? [Math.ceil(b.size / 2)] : []);
  }
  let helped = game.start(board);
  while (helped.status !== 'won') { helped = game.placeOne(helped); expect(game.isHalfway(helped)).toBe(false); }
});

test('the crosses round a finished piece swell outwards from it, and no others do', () => {
  const s = game.place(game.start(board), right[0], { noteAround: true });
  const other = board.regions.map((_, i) => i).find((i) => s.cells[i] === '.' && !board.solution.includes(i))!;
  const far = game.rippleOf(game.note(s, [other], true), [right[0]]);
  expect(far.size).toBe([...s.cells].filter((c) => c === 'n').length);
  expect(far.has(other)).toBe(false);
  const { size } = board;
  for (const [cell, away] of far) expect(away).toBe(Math.max(Math.abs(Math.floor(cell / size) - Math.floor(right[0] / size)), Math.abs((cell % size) - (right[0] % size))));
});

test('crosses from the helper say so, and it is gone soon enough', () => {
  expect(game.ruleOutAFew(game.start(board)).event).toMatchObject({ kind: 'note', helped: true });
  expect(game.note(game.start(board), [0], true).event).not.toHaveProperty('helped');
  const { jump, draw, leave } = motion.hops;
  expect(3 * (jump + draw) + leave).toBeLessThanOrEqual(1200);
  expect(motion.unroll.wait + motion.unroll.open + 160).toBeLessThan(900);
  expect(motion.stroke * 2).toBeLessThanOrEqual(140);
});
