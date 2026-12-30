import { type Board, type Unit, sightLines, unitsOf } from './board';

export type Idea = 1 | 2 | 3 | 4 | 5 | 6;

export type Step = {
  readonly idea: Idea;
  /** Cell that gets a piece, for idea 2. */
  readonly place?: number;
  /** Cells shown to hold no piece. */
  readonly ruleOut: readonly number[];
  /** The rows, columns and regions the reason talks about. */
  readonly units: readonly Unit[];
  /** The cells the reason points at. */
  readonly because: readonly number[];
  /** Idea 6 only: the imagined piece, then the pieces it forces. */
  readonly chain?: readonly number[];
};

export type Marks = { readonly pieces: ReadonlySet<number>; readonly notes: ReadonlySet<number> };

type View = {
  readonly open: ReadonlySet<number>;
  /** Units with no piece yet, and the cells left in each. */
  readonly live: readonly { unit: Unit; left: number[] }[];
};

/** The ideas list of the spec, section 9. One instance per board. */
export class Reasoner {
  readonly board: Board;
  readonly units: readonly Unit[];
  readonly sees: readonly ReadonlySet<number>[];

  constructor(board: Board) {
    this.board = board;
    this.units = unitsOf(board);
    this.sees = sightLines(board);
  }

  private view(marks: Marks): View {
    const open = new Set<number>();
    for (let i = 0; i < this.board.size ** 2; i++) {
      if (marks.notes.has(i) || marks.pieces.has(i)) continue;
      let clear = true;
      for (const p of marks.pieces) if (this.sees[p].has(i)) { clear = false; break; }
      if (clear) open.add(i);
    }
    const live = this.units
      .filter((u) => !u.cells.some((c) => marks.pieces.has(c)))
      .map((unit) => ({ unit, left: unit.cells.filter((c) => open.has(c)) }));
    return { open, live };
  }

  /** The next step in the order the spec gives, or null when the ideas up to `hardest` are stuck. */
  next(marks: Marks, hardest: Idea = 6): Step | null {
    const view = this.view(marks);
    const two = best(this.onlyOneLeft(view));
    if (two) return two;
    const one = best(this.pieceRulesOut(marks));
    if (one) return one;
    if (hardest >= 3) { const s = best(this.stuckInOneLine(view)); if (s) return s; }
    if (hardest >= 4) { const s = best(this.blocksAGroup(view)); if (s) return s; }
    if (hardest >= 5) { const s = best(this.sharingLines(view)); if (s) return s; }
    if (hardest >= 6) { const s = best(this.whatIf(marks, view)); if (s) return s; }
    return null;
  }

  /** Idea 1 on its own, for teaching it before anything is built on it. */
  blocked(marks: Marks): Step | null {
    return best(this.pieceRulesOut(marks));
  }

  private pieceRulesOut(marks: Marks): Step[] {
    return [...marks.pieces].flatMap((p) => {
      const ruleOut = [...this.sees[p]].filter((c) => !marks.notes.has(c) && !marks.pieces.has(c)).sort(byNumber);
      return ruleOut.length ? [{ idea: 1 as const, ruleOut, units: this.units.filter((u) => u.cells.includes(p)), because: [p] }] : [];
    });
  }

  private onlyOneLeft(view: View): Step[] {
    return view.live
      .filter(({ left }) => left.length === 1)
      .map(({ unit, left }) => ({ idea: 2, place: left[0], ruleOut: [], units: [unit], because: left }));
  }

  private stuckInOneLine(view: View): Step[] {
    const steps: Step[] = [];
    const lines = view.live.filter(({ unit }) => unit.kind !== 'region');
    const regions = view.live.filter(({ unit }) => unit.kind === 'region');
    const pair = (from: (typeof lines)[number], into: (typeof lines)[number]) => {
      if (!from.left.length || !from.left.every((c) => into.unit.cells.includes(c))) return;
      const ruleOut = into.left.filter((c) => !from.left.includes(c));
      if (ruleOut.length) steps.push({ idea: 3, ruleOut, units: [from.unit, into.unit], because: from.left });
    };
    for (const region of regions) for (const line of lines) { pair(region, line); pair(line, region); }
    return steps;
  }

  private blocksAGroup(view: View): Step[] {
    const steps: Step[] = [];
    for (const { unit, left } of view.live) {
      if (!left.length) continue;
      const ruleOut = [...view.open].filter((c) => !unit.cells.includes(c) && left.every((l) => this.sees[c].has(l)));
      for (const c of ruleOut) steps.push({ idea: 4, ruleOut: [c], units: [unit], because: left });
    }
    return steps;
  }

  private sharingLines(view: View): Step[] {
    const steps: Step[] = [];
    const of = (kind: string) => view.live.filter(({ unit, left }) => unit.kind === kind && left.length);
    const regions = of('region');
    for (const lines of [of('row'), of('column')])
      for (const [from, into] of [[regions, lines], [lines, regions]] as const)
        for (const k of [2, 3])
          for (const group of combinations(from, k)) {
            const cells = group.flatMap((g) => g.left);
            const touched = into.filter((t) => t.left.some((c) => cells.includes(c)));
            if (touched.length !== k) continue;
            const ruleOut = touched.flatMap((t) => t.left).filter((c) => !cells.includes(c)).sort(byNumber);
            if (ruleOut.length)
              steps.push({ idea: 5, ruleOut, units: [...group, ...touched].map((g) => g.unit), because: cells.sort(byNumber) });
          }
    return steps;
  }

  private whatIf(marks: Marks, view: View): Step[] {
    const steps: Step[] = [];
    for (let depth = 0; depth <= 3 && !steps.length; depth++)
      for (const cell of view.open) {
        const chain = this.breaks({ pieces: new Set([...marks.pieces, cell]), notes: marks.notes }, depth);
        if (chain) steps.push({ idea: 6, ruleOut: [cell], units: [chain.unit], because: [cell], chain: [cell, ...chain.cells] });
      }
    return steps;
  }

  /** Does some choice of exactly `depth` idea 2 steps leave a unit with nowhere to go? */
  private breaks(marks: Marks, depth: number): { unit: Unit; cells: number[] } | null {
    const { live } = this.view(marks);
    const dead = live.find(({ left }) => left.length === 0);
    if (dead) return { unit: dead.unit, cells: [] };
    if (depth === 0) return null;
    for (const cell of new Set(live.filter(({ left }) => left.length === 1).map(({ left }) => left[0]))) {
      const deeper = this.breaks({ pieces: new Set([...marks.pieces, cell]), notes: marks.notes }, depth - 1);
      if (deeper) return { unit: deeper.unit, cells: [cell, ...deeper.cells] };
    }
    return null;
  }
}

export type Solve = { readonly solved: boolean; readonly steps: readonly Step[]; readonly pieces: ReadonlySet<number>; readonly notes: ReadonlySet<number> };

/** Plays the ideas list until it finishes or gets stuck. */
export function solveByIdeas(board: Board, hardest: Idea = 6, start?: Marks, reasoner = new Reasoner(board)): Solve {
  const pieces = new Set(start?.pieces ?? board.givens);
  const notes = new Set(start?.notes ?? []);
  const steps: Step[] = [];
  while (pieces.size < board.size) {
    const step = reasoner.next({ pieces, notes }, hardest);
    if (!step) break;
    apply(step, pieces, notes);
    steps.push(step);
  }
  return { solved: pieces.size === board.size, steps, pieces, notes };
}

export function apply(step: Step, pieces: Set<number>, notes: Set<number>): void {
  if (step.place !== undefined) pieces.add(step.place);
  for (const c of step.ruleOut) notes.add(c);
}

const byNumber = (a: number, b: number) => a - b;

/** Fewest cells to explain, then topmost, then leftmost. */
function best(steps: readonly Step[]): Step | null {
  let pick: Step | null = null;
  for (const s of steps) {
    if (!pick) { pick = s; continue; }
    const d = s.because.length - pick.because.length || target(s) - target(pick);
    if (d < 0) pick = s;
  }
  return pick;
}
const target = (s: Step) => s.place ?? s.ruleOut[0];

function* combinations<T>(items: readonly T[], k: number, from = 0): Generator<T[]> {
  if (k === 0) { yield []; return; }
  for (let i = from; i <= items.length - k; i++)
    for (const rest of combinations(items, k - 1, i + 1)) yield [items[i], ...rest];
}
