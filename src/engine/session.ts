import { apply, type Idea, Reasoner, type Step } from './ideas';
import { type Unit, colOf, rowOf } from './board';
import type { PlayBoard } from './level-path';

/**
 * One board being played. Plain data and pure functions: no screen, sound, storage or theme.
 * Cells are one letter each, so a session is small to save:
 * `.` empty, `n` noted, `w` a wrong try (stays noted), `p` piece, `g` piece given at the start.
 */
export type Snapshot = {
  readonly cells: string;
  readonly lives: number;
  /** Mistakes on this go at the board that were not taken back. Free lives after running out don't make up for them. */
  readonly lost: number;
  readonly run: number; /** The longest run that grew on this board. One that was only brought along doesn't count. */ readonly bestRun: number;
  readonly score: number;
};
export type Help = 'hint' | 'ruleOut' | 'placeOne';
export type Status = 'playing' | 'outOfLives' | 'won';

export type GameEvent =
  | { readonly kind: 'start' | 'goOn' | 'restart' }
  | { readonly kind: 'undo'; /** It brought a life back. */ readonly life?: boolean }
  | { readonly kind: 'note' | 'clear'; readonly cells: readonly number[]; /** A helper did it. */ readonly helped?: boolean }
  | { readonly kind: 'wrong' | 'outOfLives'; readonly cells: readonly number[]; /** How long the run was that it broke. */ readonly broke: number }
  | { readonly kind: 'right' | 'won'; readonly cells: readonly number[]; /** What the piece itself was worth. */ readonly points: number; /** A helper did it. */ readonly helped?: boolean };

export type Session = Snapshot & {
  readonly board: PlayBoard;
  /** What can be taken back, the newest last: crosses and mistakes since the last right piece. */
  readonly past: readonly Snapshot[];
  /** How many more mistakes can be taken back on this go at the board. Crosses cost nothing. */
  readonly undos: number;
  readonly helps: Readonly<Record<Help, number>>;
  /** Wrong tries, taken back or not. Undo gives the life back, but it did happen. */
  readonly slips: number;
  /** Right pieces in a row before this board began. A mistake loses them, and starting the board again goes back to them. */
  readonly from: number;
  /** Times the player had another go: went on with new lives, or cleared the board. */
  readonly again: number;
  readonly status: Status;
  /** The last thing that happened, for movement and sound. `turn` goes up with each one. */
  readonly event: GameEvent;
  readonly turn: number;
};

export const LIVES = 3;
/** Mistakes that can be taken back, on every board. */
export const UNDOS = 2;

/** A right piece is worth more the longer the run, up to a limit. */
const LONGEST = 20;
export const pointsFor = (run: number) => 100 + 10 * Math.min(run - 1, LONGEST);
/** For each life that was kept, when a board is done. */
export const BONUS = 50;
/** How many lives were kept on this go. A mistake that was taken back counts as never made. Free lives after running out only help to go on. */
export const kept = ({ lives, lost }: Pick<Snapshot, 'lives' | 'lost'>) => Math.max(0, Math.min(lives, LIVES - lost));

/** Every so many right pieces in a row, the whole board celebrates. */
export const PARTY = 10;
export const isParty = ({ event, run }: Pick<Session, 'event' | 'run'>) => (event.kind === 'right' || event.kind === 'won') && !event.helped && run % PARTY === 0;

export type Hint =
  /** Something noted is wrong, so sort that out first. */
  | { readonly kind: 'fix'; readonly cells: readonly number[] }
  | { readonly kind: 'step'; readonly step: Step };

export function start(board: PlayBoard, from = 0): Session {
  const cells = board.regions.map((_, i) => (board.givens.includes(i) ? 'g' : '.')).join('');
  return { board, cells, lives: LIVES, lost: 0, run: from, bestRun: 0, score: 0, past: [], undos: UNDOS, helps: { hint: 0, ruleOut: 0, placeOne: 0 }, slips: 0, from, again: 0, status: 'playing', event: { kind: 'start' }, turn: 0 };
}

export const isPiece = (letter: string) => letter === 'p' || letter === 'g';
export const isNoted = (letter: string) => letter === 'n' || letter === 'w';
export const piecesOf = (s: Pick<Session, 'cells'>) => [...s.cells].flatMap((c, i) => (isPiece(c) ? [i] : []));
const notesOf = (s: Pick<Session, 'cells'>) => [...s.cells].flatMap((c, i) => (isNoted(c) ? [i] : []));

/** One tap, or one whole drag. Only empty cells can be noted and only the player's own notes cleared. */
export function note(s: Session, cells: readonly number[], on: boolean): Session {
  const touched = [...new Set(cells)].filter((c) => s.cells[c] === (on ? '.' : 'n'));
  if (s.status !== 'playing' || !touched.length) return s;
  return act(s, { cells: write(s.cells, touched, on ? 'n' : '.') }, { kind: on ? 'note' : 'clear', cells: touched });
}

/** Places a piece. It is checked at once. */
export function place(s: Session, cell: number, options: { noteAround?: boolean; helped?: boolean } = {}): Session {
  if (s.status !== 'playing' || isPiece(s.cells[cell]) || s.cells[cell] === 'w') return s;
  if (!s.board.solution.includes(cell)) {
    const lives = s.lives - 1;
    return { ...act(s, { cells: write(s.cells, [cell], 'w'), lives, lost: s.lost + 1, run: 0 }, { kind: lives ? 'wrong' : 'outOfLives', cells: [cell], broke: s.run }), slips: s.slips + 1, from: 0 };
  }
  let cells = write(s.cells, [cell], 'p');
  if (options.noteAround) {
    const seen = new Reasoner(s.board).sees[cell];
    cells = write(cells, [...seen].filter((c) => cells[c] === '.'), 'n');
  }
  const run = options.helped ? s.run : s.run + 1;
  const won = piecesOf({ cells }).length === s.board.size;
  const points = options.helped ? 0 : pointsFor(run);
  // A right piece is final, and so is everything before it.
  return settled(act(s, { cells, run, bestRun: Math.max(run, s.bestRun), score: s.score + points + (won ? BONUS * kept(s) : 0) }, { kind: won ? 'won' : 'right', cells: [cell], points, ...(options.helped ? { helped: true } : null) }));
}

/** What the next undo would take back. A mistake needs one of the board's few. */
export function takesBack(s: Session): 'crosses' | 'mistake' | 'noneLeft' | 'nothing' {
  const back = s.past.at(-1);
  if (!back || s.status !== 'playing') return 'nothing';
  return back.lives === s.lives ? 'crosses' : s.undos ? 'mistake' : 'noneLeft';
}

/** Takes back crosses, or a mistake with its life. The run that a mistake broke stays broken. */
export function undo(s: Session): Session {
  const takes = takesBack(s);
  if (takes !== 'crosses' && takes !== 'mistake') return s;
  const back = s.past.at(-1)!;
  return { ...s, ...back, run: s.run, undos: s.undos - Number(takes === 'mistake'), past: s.past.slice(0, -1), event: { kind: 'undo', ...(takes === 'mistake' ? { life: true } : null) }, turn: s.turn + 1 };
}

/** Three new lives, free, on the same board. */
export function goOn(s: Session): Session {
  return s.status === 'outOfLives' ? { ...settled(act(s, { lives: LIVES }, { kind: 'goOn' })), again: s.again + 1 } : s;
}

export function restart(s: Session): Session {
  const fresh = start(s.board);
  return { ...settled(act(s, { cells: fresh.cells, lives: LIVES, lost: 0, run: s.from, bestRun: 0, score: 0 }, { kind: 'restart' })), undos: UNDOS, again: s.again + 1 };
}

/** What to look at next. The same board always gives the same hint. Teaching shows every blocked cell first. */
export function findHint(s: Session, teaching = false): Hint | null {
  if (s.status !== 'playing') return null;
  const wrong = notesOf(s).filter((c) => s.board.solution.includes(c));
  if (wrong.length) return { kind: 'fix', cells: wrong };
  const reasoner = new Reasoner(s.board);
  const marks = { pieces: new Set(piecesOf(s)), notes: new Set(notesOf(s)) };
  const step = (teaching && reasoner.blocked(marks)) || reasoner.next(marks, 6);
  return step && { kind: 'step', step };
}

export function countHint(s: Session): Session {
  return { ...s, helps: { ...s.helps, hint: s.helps.hint + 1 } };
}

/** Does the hint for the player. */
export function takeHint(s: Session, hint: Hint): Session {
  if (hint.kind === 'fix') return note(s, hint.cells, false);
  return hint.step.place === undefined ? note(s, hint.step.ruleOut, true) : place(s, hint.step.place, { helped: true });
}

/** Notes a few cells that can't hold a piece, those the next reasons would rule out. */
export function ruleOutAFew(s: Session, howMany = 3): Session {
  if (s.status !== 'playing') return s;
  const reasoner = new Reasoner(s.board);
  const pieces = new Set(piecesOf(s));
  const notes = new Set(notesOf(s).filter((c) => !s.board.solution.includes(c)));
  const found: number[] = [];
  while (found.length < howMany) {
    // What the pieces already block comes first. After that, what the harder reasons would show.
    const step = reasoner.blocked({ pieces, notes }) ?? (pieces.size < s.board.size ? reasoner.next({ pieces, notes }, 6) : null);
    if (!step) break;
    apply(step, pieces, notes);
    found.push(...step.ruleOut.filter((c) => s.cells[c] === '.'));
  }
  const next = note(s, found.slice(0, howMany), true);
  return next === s || next.event.kind !== 'note' ? s : { ...next, event: { ...next.event, helped: true }, helps: { ...s.helps, ruleOut: s.helps.ruleOut + 1 } };
}

/** Places one right piece, the one the next reasons lead to. */
export function placeOne(s: Session, options: { noteAround?: boolean } = {}): Session {
  if (s.status !== 'playing') return s;
  const reasoner = new Reasoner(s.board);
  const pieces = new Set(piecesOf(s));
  const notes = new Set(notesOf(s).filter((c) => !s.board.solution.includes(c)));
  for (;;) {
    const step = reasoner.next({ pieces, notes }, 6);
    const cell = step ? step.place : s.board.solution.find((c) => !pieces.has(c));
    if (cell !== undefined) return { ...place(s, cell, { ...options, helped: true }), helps: { ...s.helps, placeOne: s.helps.placeOne + 1 } };
    apply(step!, pieces, notes);
  }
}

/**
 * What the last marks finished off: every square that one piece blocks, or that all of them do. The player can see
 * that for themselves, so saying so gives nothing away.
 */
export function tidied(s: Session): { readonly pieces: readonly number[]; readonly all: boolean } | null {
  const before = s.past.at(-1);
  if (s.event.kind !== 'note' || !before) return null;
  const { sees } = new Reasoner(s.board);
  const open = (cells: string, piece: number) => [...sees[piece]].some((c) => cells[c] === '.');
  const all = piecesOf(s);
  const pieces = all.filter((p) => open(before.cells, p) && !open(s.cells, p));
  return pieces.length ? { pieces, all: all.every((p) => !open(s.cells, p)) } : null;
}

/** Regions that share a side with this one. */
function beside({ size, regions }: Session['board'], region: number): readonly number[] {
  const near = new Set<number>();
  regions.forEach((r, i) => { for (const j of [i % size < size - 1 ? i + 1 : -1, i + size < size * size ? i + size : -1]) if (j >= 0 && regions[j] !== r) { if (r === region) near.add(regions[j]); if (regions[j] === region) near.add(r); } });
  return [...near];
}

/** The pieces round the newest one, if its region was the last open one among all those beside it. It happens about once on a board, and never with the last piece, which has a feast of its own. */
export function settles(s: Session): readonly number[] | null {
  if (s.event.kind !== 'right' || s.event.helped) return null;
  const left = regionsLeft(s);
  const near = beside(s.board, s.board.regions[s.event.cells[0]]);
  return near.length > 1 && near.every((r) => !left.includes(r)) ? piecesOf(s).filter((c) => near.includes(s.board.regions[c])) : null;
}

/** Empty squares that a piece already rules out. A hint counts them as gone, so it has to show them. */
export function blockedNow(s: Session): number[] {
  const { sees } = new Reasoner(s.board);
  const seen = new Set(piecesOf(s).flatMap((c) => [...sees[c]]));
  return [...seen].filter((c) => s.cells[c] === '.');
}

export type Clash = { readonly with: number; readonly by: readonly Rule[] };
export type Rule = 'touch' | 'region' | 'row' | 'column';

/** Why the last wrong try can't be right, as far as the board shows it: every piece it clashes with, and by which rules. A piece that touches it comes first. */
export function clashes(s: Session): readonly Clash[] {
  if (s.event.kind !== 'wrong' && s.event.kind !== 'outOfLives') return [];
  const [cell] = s.event.cells;
  const { size, regions } = s.board;
  const found = piecesOf(s).map((c) => {
    const [down, across] = [Math.abs(rowOf(size, c) - rowOf(size, cell)), Math.abs(colOf(size, c) - colOf(size, cell))];
    const broken = { touch: down < 2 && across < 2, region: regions[c] === regions[cell], row: !down, column: !across };
    return { with: c, by: (['touch', 'region', 'row', 'column'] as const).filter((rule) => broken[rule]) };
  }).filter(({ by }) => by.length);
  return found.sort((x, y) => Number(y.by[0] === 'touch') - Number(x.by[0] === 'touch'));
}

/** A row, column or region that a piece on `cell` would leave with no square at all, in the order of the rules. Only a lesson says so: on a real board it would give things away. */
export function starved(s: Session, cell: number): Unit | null {
  const { sees, units } = new Reasoner(s.board);
  const pieces = [...piecesOf(s), cell];
  return units.find((u) => !u.cells.some((c) => pieces.includes(c)) && u.cells.every((c) => pieces.some((p) => sees[p].has(c)))) ?? null;
}

/** The crosses round pieces that have every square they block crossed out, and how far each is from its piece. */
export function rippleOf(s: Session, pieces: readonly number[]): ReadonlyMap<number, number> {
  const { sees } = new Reasoner(s.board);
  const { size } = s.board;
  const far = new Map<number, number>();
  for (const p of pieces) for (const c of sees[p]) if (isNoted(s.cells[c])) far.set(c, Math.min(far.get(c) ?? size, Math.max(Math.abs(rowOf(size, c) - rowOf(size, p)), Math.abs(colOf(size, c) - colOf(size, p)))));
  return far;
}

/** The player's own piece is the one that makes it half of them. */
export const isHalfway = ({ event, board, cells }: Session) => event.kind === 'right' && !event.helped && piecesOf({ cells }).length === Math.ceil(board.size / 2);

/** Regions that still need a piece, for the row of regions under the rules. */
export function regionsLeft(s: Session): number[] {
  const done = new Set(piecesOf(s).map((c) => s.board.regions[c]));
  return Array.from({ length: s.board.size }, (_, i) => i).filter((r) => !done.has(r));
}

export const hardestIdea = (board: PlayBoard) => (board.level + 1) as Idea;

/** The part of a saved history that can still be taken back: only crosses, and tries that cost a life. */
export function takeable(past: readonly Snapshot[], now: Snapshot): readonly Snapshot[] {
  const all = [...past, now];
  const pieces = (s: Snapshot) => piecesOf(s).join();
  let from = past.length;
  while (from > 0 && pieces(all[from - 1]) === pieces(now) && all[from - 1].lives >= all[from].lives) from--;
  return past.slice(from);
}

/** Nothing has been done on this board yet. */
export const untouched = (s: Pick<Session, 'cells'>) => !/[nwp]/.test(s.cells);

const settled = (s: Session): Session => ({ ...s, past: [] });
const snapshot = ({ cells, lives, lost, run, bestRun, score }: Snapshot): Snapshot => ({ cells, lives, lost, run, bestRun, score });
const statusOf = (board: PlayBoard, at: Snapshot): Status => (piecesOf(at).length === board.size ? 'won' : at.lives <= 0 ? 'outOfLives' : 'playing');
function act(s: Session, change: Partial<Snapshot>, event: GameEvent): Session {
  const next = { ...s, ...change };
  return { ...next, past: [...s.past, snapshot(s)], status: statusOf(s.board, next), event, turn: s.turn + 1 };
}
function write(cells: string, at: readonly number[], letter: string): string {
  const out = [...cells];
  for (const c of at) out[c] = letter;
  return out.join('');
}
