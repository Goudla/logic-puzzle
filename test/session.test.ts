import { describe, expect, test } from 'vitest';
import { levelBoard } from '../src/content/boards';
import { randomFrom } from '../src/engine/generate';
import { Reasoner } from '../src/engine/ideas';
import * as game from '../src/engine/session';

const board = levelBoard(12, 10);
const wrongCells = board.regions.map((_, i) => i).filter((i) => !board.solution.includes(i));

describe('marking', () => {
  test('a tap or a drag is one act, and leaves pieces and wrong tries alone', () => {
    let s = game.place(game.start(board), board.solution[0]);
    s = game.place(s, wrongCells[0]);
    const before = s.cells;
    s = game.note(s, board.regions.map((_, i) => i), true);
    expect(s.cells[board.solution[0]]).toBe('p');
    expect(s.cells[wrongCells[0]]).toBe('w');
    expect(s.cells).not.toContain('.');
    expect(game.undo(s).cells).toBe(before);
  });
});

describe('placing', () => {
  test('a right piece stays and builds a run', () => {
    let s = game.start(board);
    for (const c of board.solution.slice(0, 3)) s = game.place(s, c);
    expect(s.run).toBe(3);
    expect(s.score).toBe(100 + 110 + 120);
    expect(game.note(s, [board.solution[0]], false)).toBe(s);
  });

  test('a wrong one costs a life, ends the run, stays noted, and cannot cost twice', () => {
    let s = game.place(game.start(board), board.solution[0]);
    s = game.place(s, wrongCells[3]);
    expect(s).toMatchObject({ lives: 2, run: 0, event: { kind: 'wrong', cells: [wrongCells[3]] } });
    expect(game.place(s, wrongCells[3])).toBe(s);
  });

  test('a run goes on from the board before, and only a mistake ends it', () => {
    let s = game.start(board, 9);
    s = game.place(s, board.solution[0]);
    expect(s).toMatchObject({ run: 10, bestRun: 10, score: game.pointsFor(10) });
    expect(game.isParty(s)).toBe(true);
    expect(game.isParty(game.placeOne(s))).toBe(false);
    // Also when it is the last one of the board.
    let last = game.start(board, 10 - board.solution.length);
    for (const c of board.solution) last = game.place(last, c);
    expect([last.status, game.isParty(last)]).toEqual(['won', true]);
    expect(game.restart(s)).toMatchObject({ run: 9, again: 1 });
    s = game.restart(game.place(s, wrongCells.find((c) => s.cells[c] === '.')!));
    expect(s).toMatchObject({ run: 0, bestRun: 0 });
  });

  test('a long run that is only brought along and then broken is not the best one of this board', () => {
    let s = game.place(game.start(board, 12), wrongCells[3]);
    expect(s).toMatchObject({ bestRun: 0, event: { broke: 12 } });
    for (const c of board.solution.slice(0, 2)) s = game.place(s, c);
    expect(s).toMatchObject({ run: 2, bestRun: 2 });
  });

  test('points grow with the run, up to a limit', () => {
    expect(game.pointsFor(2)).toBeGreaterThan(game.pointsFor(1));
    expect(game.pointsFor(21)).toBe(game.pointsFor(500));
  });

  test('undoing a wrong one gives the life back', () => {
    const s = game.place(game.start(board), wrongCells[3]);
    expect(game.undo(s)).toMatchObject({ lives: 3, cells: game.start(board).cells });
  });

  test('a wrong one taken back still happened, and still broke the run', () => {
    let s = game.start(board);
    for (const c of board.solution.slice(0, 3)) s = game.place(s, c);
    s = game.undo(game.place(s, wrongCells.find((c) => s.cells[c] === '.')!));
    expect(s).toMatchObject({ lives: 3, slips: 1, run: 0, bestRun: 3 });
    expect(game.place(s, board.solution[3]).run).toBe(1);
  });

  test('a right piece is final, and so is everything before it', () => {
    const noted = game.note(game.start(board), [wrongCells[0]], true);
    const s = game.place(noted, board.solution[0]);
    expect(game.takesBack(s)).toBe('nothing');
    expect(game.undo(s)).toBe(s);
    const next = game.note(s, [wrongCells.find((c) => s.cells[c] === '.')!], true);
    expect(game.undo(next)).toMatchObject({ cells: s.cells, score: s.score, undos: 2 });
    expect(game.undo(game.undo(next)).cells).toBe(s.cells);
    // A helper's piece is just as final.
    expect(game.takesBack(game.placeOne(noted))).toBe('nothing');
  });

  test('every board has two mistakes to take back, and crosses cost none of them', () => {
    const slip = (s: game.Session) => game.place(s, wrongCells.find((c) => s.cells[c] === '.')!);
    let s = game.start(board);
    for (let n = 0; n < 9; n++) s = game.undo(game.note(s, [n], true));
    expect(s.undos).toBe(2);
    s = game.undo(game.undo(slip(slip(s))));
    expect(s).toMatchObject({ lives: 3, lost: 0, undos: 0, cells: game.start(board).cells });
    s = slip(s);
    expect(game.takesBack(s)).toBe('noneLeft');
    expect(game.undo(s)).toBe(s);
    // Crosses on top of it still go back.
    expect(game.undo(game.note(s, [wrongCells.find((c) => s.cells[c] === '.')!], true)).cells).toBe(s.cells);
    expect(game.restart(s)).toMatchObject({ undos: 2, past: [] });
    // Going on with free lives brings none back, and what came before is settled.
    const on = game.goOn(slip(slip(s)));
    expect(on).toMatchObject({ undos: 0, past: [], lives: 3 });
  });

  test('of an older saved history only crosses and mistakes since the last right piece are left', () => {
    const at = (s: game.Session): game.Snapshot => ({ cells: s.cells, lives: s.lives, lost: s.lost, run: s.run, bestRun: s.bestRun, score: s.score });
    const free = (s: game.Session) => wrongCells.find((c) => s.cells[c] === '.')!;
    const one = game.note(game.start(board), [wrongCells[0]], true);
    const two = game.place(one, board.solution[0]);
    const three = game.note(two, [free(two)], true);
    const four = game.place(three, free(three));
    expect(game.takeable([game.start(board), one, two, three].map(at), at(four))).toEqual([at(two), at(three)]);
    expect(game.takeable([one].map(at), at(two))).toEqual([]);
    const out = game.place(game.place(four, free(four)), wrongCells.at(-1)!);
    expect(game.takeable([four, out].map(at), at(game.goOn(out)))).toEqual([]);
    expect(game.takeable([four].map(at), at(game.restart(four)))).toEqual([]);
  });

  test('with no lives left the board waits, and going on is free', () => {
    let s = game.start(board);
    for (const c of wrongCells.slice(0, 3)) s = game.place(s, c);
    expect(s).toMatchObject({ status: 'outOfLives', lives: 0 });
    expect(game.place(s, board.solution[0])).toBe(s);
    const on = game.goOn(s);
    expect(on).toMatchObject({ status: 'playing', lives: 3, cells: s.cells });
    expect(game.restart(s)).toMatchObject({ status: 'playing', lives: 3, cells: game.start(board).cells });
  });

  test('only lives that were kept pay at the end, a mistake taken back counts as never made, and starting again is a clean go', () => {
    const tries = wrongCells.slice(0, 4);
    const done = (s: game.Session) => { let at = s; for (const c of board.solution) at = game.place(at, c); return at; };
    const bonus = (s: game.Session) => { const end = done(s); return game.BONUS * game.kept(end); };
    const paid = done(game.start(board));
    expect(paid.score).toBe(board.solution.reduce((sum, _, i) => sum + game.pointsFor(i + 1), 0) + 150);
    const fresh = game.start(board);
    const slip = (s: game.Session, n = 1) => tries.slice(0, n).reduce((at, c) => game.place(at, c), s);
    expect(bonus(fresh)).toBe(150);
    expect(bonus(slip(fresh))).toBe(100);
    expect(bonus(game.goOn(slip(fresh, 3)))).toBe(0);
    expect([game.undo(slip(fresh)).lives, bonus(game.undo(slip(fresh)))]).toEqual([3, 150]);
    expect(bonus(game.undo(slip(game.undo(slip(fresh)))))).toBe(150);
    expect(bonus(game.undo(slip(fresh, 2)))).toBe(100);
    // After running out, a mistake on the free ones can be taken back, and still nothing is paid.
    expect(bonus(game.undo(slip(game.goOn(slip(fresh, 3)), 4)))).toBe(0);
    expect(bonus(game.restart(slip(fresh, 2)))).toBe(150);
    expect(bonus(slip(game.restart(slip(fresh, 2))))).toBe(100);
  });

  test('the last right piece finishes the board', () => {
    let s = game.start(board);
    for (const c of board.solution) s = game.place(s, c);
    expect(s).toMatchObject({ status: 'won', event: { kind: 'won' } });
    expect(game.undo(s)).toBe(s);
  });
});

describe('helpers', () => {
  test('hints alone finish it, even after wrong notes', () => {
    let s = game.note(game.start(board), board.solution, true);
    expect(game.findHint(s)).toMatchObject({ kind: 'fix' });
    for (let n = 0; n < 200 && s.status === 'playing'; n++) s = game.takeHint(s, game.findHint(s)!);
    expect(s).toMatchObject({ status: 'won', lives: 3 });
  });

  test('ruling out never hides a right cell', () => {
    let s = game.start(board);
    for (let n = 0; n < 40; n++) s = game.ruleOutAFew(s);
    for (const c of board.solution) expect(s.cells[c]).not.toBe('n');
    expect(s.helps.ruleOut).toBeGreaterThan(3);
  });

  test('ruling out always has something to cross out until every wrong square is crossed', () => {
    for (const n of [1, 12, 93]) {
      const b = levelBoard(n, 10);
      let s = b.solution.slice(0, 2).reduce((at, c) => game.place(at, c), game.start(b));
      while ([...s.cells].some((c, i) => c === '.' && !b.solution.includes(i))) {
        const next = game.ruleOutAFew(s);
        expect(next).not.toBe(s);
        s = next;
      }
    }
  });

  test('placing one is always right, scores nothing and keeps the run', () => {
    let s = game.place(game.start(board), board.solution[2]);
    s = game.placeOne(s);
    expect(s).toMatchObject({ run: 1, score: 100, lives: 3 });
    expect(game.piecesOf(s)).toHaveLength(2);
  });
});

test('whatever is played, undo gives back exactly what it took and never touches a right piece', () => {
  const random = randomFrom(5);
  let s = game.start(board);
  for (let n = 0; n < 400 && s.status !== 'won'; n++) {
    const cell = Math.floor(random() * board.size ** 2);
    const roll = random();
    if (s.status === 'outOfLives') { s = game.goOn(s); continue; }
    const next = roll < 0.5 ? game.note(s, [cell], s.cells[cell] === '.') : roll < 0.7 ? game.place(s, cell) : roll < 0.72 ? game.restart(s) : roll < 0.8 ? game.ruleOutAFew(s, 1) : game.undo(s);
    if (next !== s && roll < 0.8 && next.status === 'playing' && ['crosses', 'mistake'].includes(game.takesBack(next))) expect(game.undo(next)).toMatchObject({ cells: s.cells, lives: s.lives, lost: s.lost, score: s.score });
    if (roll >= 0.8) expect(game.piecesOf(next)).toEqual(game.piecesOf(s));
    expect(next.undos).toBeGreaterThanOrEqual(0);
    s = next;
  }
});

test('a session survives being saved as text', () => {
  const s = game.place(game.start(board), wrongCells[0]);
  expect(game.undo(JSON.parse(JSON.stringify(s)))).toEqual(game.undo(s));
});

describe('squares a piece rules out', () => {
  const s = game.place(game.start(board), board.solution[0]);

  test('are the ones it sees that are still empty', () => {
    const gone = game.blockedNow(s);
    expect(gone.length).toBeGreaterThan(0);
    expect(gone.every((c) => s.cells[c] === '.' && !board.solution.includes(c))).toBe(true);
    expect(game.blockedNow(game.note(s, gone, true))).toEqual([]);
  });

  test('earn praise only when the last of them is crossed, never for a cross that would give something away', () => {
    const gone = game.blockedNow(s);
    const nearly = game.note(s, gone.slice(1), true);
    expect(game.tidied(nearly)).toBeNull();
    const all = game.note(nearly, [gone[0]], true);
    expect(game.tidied(all)).toEqual({ pieces: [board.solution[0]], all: true });
    const more = wrongCells.find((c) => all.cells[c] === '.')!;
    expect(game.tidied(game.note(all, [more], true))).toBeNull();
  });

  test('earn praise for one piece while another still has some open', () => {
    const two = game.place(s, board.solution[board.size - 1]);
    const { sees } = new Reasoner(board);
    const first = [...sees[board.solution[0]]].filter((c) => two.cells[c] === '.');
    expect(game.tidied(game.note(two, first, true))).toEqual({ pieces: [board.solution[0]], all: false });
  });
});

describe('why a try was wrong', () => {
  const s = game.place(game.start(board), board.solution[0]);
  const { size, regions } = board;
  const [row, col] = [Math.floor(board.solution[0] / size), board.solution[0] % size];
  const how = (cell: number) => game.clashes(game.place(s, cell))[0]?.by[0];
  const first = (is: (r: number, c: number, i: number) => boolean) => wrongCells.find((i) => is(Math.floor(i / size), i % size, i))!;
  const far = (r: number, c: number) => Math.abs(r - row) > 1 || Math.abs(c - col) > 1;

  test('it names the rule and the piece the board already shows', () => {
    expect(how(first((r, c) => !far(r, c)))).toBe('touch');
    expect(how(first((r, c, i) => r === row && far(r, c) && regions[i] !== regions[board.solution[0]]))).toBe('row');
    expect(how(first((r, c, i) => c === col && far(r, c) && regions[i] !== regions[board.solution[0]]))).toBe('column');
    expect(game.clashes(game.place(s, first((r, c) => !far(r, c)))).map((c) => c.with)).toEqual([board.solution[0]]);
  });

  test('it finds every piece and every rule at once, a touching one first', () => {
    const all = game.place({ ...s, cells: [...s.cells].map((c, i) => (board.solution.slice(0, 3).includes(i) ? 'p' : c)).join('') }, wrongCells.find((i) => Math.floor(i / size) === 1 && Math.abs((i % size) - col) < 2)!);
    const found = game.clashes(all);
    expect(found.map((c) => c.with)).toContain(board.solution[1]);
    expect(found[0].by[0]).toBe('touch');
    expect(found.find((c) => c.with === board.solution[1])!.by).toContain('row');
  });

  test('it says nothing when no piece shows it, so it gives nothing away', () => {
    const seen = new Set(game.blockedNow(s));
    expect(how(wrongCells.find((c) => !seen.has(c))!)).toBeUndefined();
    expect(game.clashes(s)).toEqual([]);
  });
});

test('a piece settles its region when that was the last open one beside its neighbours, and then the neighbours are named', () => {
  let seen = 0;
  for (let n = 20; n < 60; n++) {
    const board = levelBoard(n, 8);
    let s = game.start(board);
    // In no order at all, as a player finds them.
    for (const c of board.solution.filter((c) => !board.givens.includes(c)).sort((a, b) => ((a * 7919) % 101) - ((b * 7919) % 101))) {
      s = game.place(s, c);
      const round = game.settles(s);
      const { size, regions } = board;
      const mine = regions[c];
      const near = new Set(regions.flatMap((r, i) => [[i, i % size < size - 1 ? i + 1 : i], [i, i + size < size * size ? i + size : i]]).filter(([a, b]) => regions[a] !== regions[b] && [regions[a], regions[b]].includes(mine)).map(([a, b]) => (regions[a] === mine ? regions[b] : regions[a])));
      const open = game.regionsLeft(s);
      // Never with the last piece, which has a feast of its own.
      const due = s.status === 'playing' && near.size > 1 && [...near].every((r) => !open.includes(r));
      expect(!!round).toBe(due);
      if (round) { seen++; expect(new Set(round.map((i) => regions[i]))).toEqual(near); }
    }
    expect(game.settles(game.undo(s))).toBeNull();
  }
  // About once on a board, so that it stays something.
  expect(seen).toBeGreaterThan(20);
  expect(seen).toBeLessThan(70);
});
