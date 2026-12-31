import { BONUS, type Session, isPiece, pointsFor, regionsLeft } from '../../engine/session';

/** One success, told in order: it lands, the points show, and an ember carries it to the key. */
export type Story = {
  /** The turn it began with. */
  readonly id: number;
  readonly cell: number;
  readonly region: number;
  readonly points: number;
  /** How much of it the run has added. */
  readonly more: number;
  /** Where the other pieces are. */
  readonly others: readonly number[];
  /** The first one told on this board is nought. Those that run at once stand on parts of their own. */
  readonly place: number;
  /** How many regions there are now, counting this one. */
  readonly nth: number;
};

/** What the screen has seen of a board so far, and which successes are still on their way. */
export type Seen = { readonly board: Session['board'] | null; readonly turn: number; readonly told: number; readonly stories: readonly Story[] };
export const NOTHING_SEEN: Seen = { board: null, turn: 0, told: 0, stories: [] };

/** The game is always ahead of the picture. This keeps what still has to be told, and drops what an undo or a new board has made untrue. */
export function follow(seen: Seen, session: Session | null): Seen {
  if (!session) return seen.board ? NOTHING_SEEN : seen;
  const { board, turn, event, cells, lives, past } = session;
  if (seen.board !== board) return { board, turn, told: 0, stories: [] };
  if (seen.turn === turn) return seen;
  const stories = seen.stories.filter((s) => isPiece(cells[s.cell]));
  if (event.kind !== 'right' && event.kind !== 'won') return { ...seen, turn, stories };
  const [cell] = event.cells;
  const gained = session.score - (past.at(-1)?.score ?? 0) - (event.kind === 'won' ? BONUS * lives : 0);
  const more = Math.max(0, gained - pointsFor(1));
  return { board, turn, told: seen.told + 1, stories: [...stories, { id: turn, cell, region: board.regions[cell], points: gained, more, others: [...cells].flatMap((c, i) => (i !== cell && isPiece(c) ? [i] : [])), place: seen.told, nth: board.size - regionsLeft(session).length }] };
}

export type Point = { readonly x: number; readonly y: number };
export type Box = Point & { readonly width: number; readonly height: number };
/** A bend with four corners, as drawing programs know it. */
export type Flight = { readonly from: Point; readonly up: Point; readonly over: Point; readonly to: Point };

const middleOf = ({ x, y, width, height }: Box): Point => ({ x: x + width / 2, y: y + height / 2 });
const within = (value: number, least: number, most: number) => Math.min(Math.max(value, least), Math.max(least, most));

/** The ways it tries: how wide, to which side, and how far up it is before it turns. The last ones leave low and sideways, for a square with its points right above it. */
const WAYS = [0.25, 0.02].flatMap((up) => [1, -1, 1.7, -1.7, 2.4, -2.4].map((wide) => ({ wide, up })));

/**
 * From a piece's mouth, up into the air, and into its marker from below, so that it crosses no other marker beside it. It never leaves the screen,
 * and it goes round what has to be seen: of all its ways it takes the one that covers least of `avoid`, and then the one that bends.
 */
export function flightOf(mouth: Point, marker: Box, screen: { readonly width: number; readonly height: number }, avoid: readonly Box[] = []): { readonly flight: Flight; readonly cost: number } {
  const to = middleOf(marker);
  const [dx, dy] = [to.x - mouth.x, to.y - mouth.y];
  const far = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.max(34, far * 0.24);
  // A short flight is a slow one. It leaves from the corner of the mouth, so that the ember doesn't hang in the piece's face.
  const aside = far < 170 ? 15 : 0;
  const lift = Math.max(20, far * 0.08);
  // It starts slowly, so what it covers first it covers longest.
  const ways = WAYS.map(({ wide, up: soon }) => {
    const corner = (part: number): Point => ({
      x: within(mouth.x + dx * part - (dy / far) * bend * wide, 16, screen.width - 16),
      y: within(mouth.y + dy * part + (dx / far) * bend * wide - (soon < 0.1 ? 0 : lift), 16, screen.height - 16),
    });
    const up = corner(soon);
    const over = { x: within(to.x + (corner(0.8).x - to.x) * 0.25, 16, screen.width - 16), y: within(to.y + Math.min(70, far * 0.4), 16, screen.height - 16) };
    const flight = { from: { x: mouth.x + Math.sign(up.x - mouth.x) * aside, y: mouth.y }, up, over, to };
    const off = Math.abs([up, over].reduce((sum, { x, y }) => sum + ((x - mouth.x) * dy - (y - mouth.y) * dx) / far, 0));
    const covers = Array.from({ length: 16 }, (_, k) => at(flight, ease((k + 2) / 18))).filter(({ x, y }) => avoid.some((box) => x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height)).length;
    // Nearly straight is no flight at all, and a wide way round needs a reason.
    return { flight, cost: covers * 10 + (off < 20 ? 12 : 0) + (Math.abs(wide) - 1) * 6 + (soon < 0.1 ? 5 : 0) - Math.min(off, 60) / 60 };
  });
  return ways.reduce((best, way) => (way.cost < best.cost ? way : best));
}

/** Slow out of the mouth and quicker and quicker, as if the marker drew it in. */
export function ease(part: number): number {
  'worklet';
  return 0.35 * part + 0.65 * part * part;
}

/** Where on its way it is, with nought at the piece and one at the marker. */
export function at({ from, up, over, to }: Flight, part: number): Point {
  'worklet';
  const [a, b, c, d] = [(1 - part) ** 3, 3 * part * (1 - part) ** 2, 3 * part * part * (1 - part), part ** 3];
  return { x: a * from.x + b * up.x + c * over.x + d * to.x, y: a * from.y + b * up.y + c * over.y + d * to.y };
}

/** Where the points can stand: above their square, or below it on the top row, or beside it. Always whole. `words` is their own size. */
export function pointsAt(where: 'over' | 'left' | 'right', cell: number, size: number, board: Box, screen: { readonly width: number }, words: { readonly width: number; readonly height: number }): Point {
  const side = board.width / size;
  const [row, col] = [Math.floor(cell / size), cell % size];
  const [left, top] = [board.x + col * side, board.y + row * side];
  if (where !== 'over') return { x: where === 'left' ? left - words.width : left + side, y: top + (side - words.height) / 2 };
  return { x: within(left + side / 2 - words.width / 2, 6, screen.width - words.width - 6), y: row ? top - words.height * 0.92 : top + side * 0.96 };
}

const wider = ({ x, y, width, height }: Box, by: number): Box => ({ x: x - by, y: y - by, width: width + by * 2, height: height + by * 2 });
const meet = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Finds the points a place and the ember a way at once, so that neither covers the other, nor another piece. The points stand above their square unless that would be in the way. */
export function plan(cell: number, others: readonly number[], size: number, board: Box, marker: Box | null, screen: { readonly width: number; readonly height: number }, words: { readonly width: number; readonly height: number }): { readonly points: Point; readonly left: boolean; readonly flight: Flight | null } {
  const side = board.width / size;
  const middle = (i: number): Point => ({ x: board.x + ((i % size) + 0.5) * side, y: board.y + (Math.floor(i / size) + 0.5) * side });
  const pieces = others.map(middle).map(({ x, y }): Box => wider({ x, y, width: 0, height: 0 }, side * 0.42));
  const { x, y } = middle(cell);
  const all = (['over', 'left', 'right'] as const).flatMap((where) => {
    const points = pointsAt(where, cell, size, board, screen, words);
    if (points.x < 4 || points.x + words.width > screen.width - 4) return [];
    const box = { ...points, ...words };
    const way = marker && flightOf({ x, y: y + side * 0.24 }, marker, screen, [wider(box, 12), ...pieces.map((piece) => wider(piece, side * 0.1))]);
    return [{ points, left: where === 'left', flight: way && way.flight, cost: (way?.cost ?? 0) + (where === 'over' ? 0 : 7) + pieces.filter((piece) => meet(piece, box)).length * 14 }];
  });
  return all.reduce((best, one) => (one.cost < best.cost ? one : best));
}

/** The points of a drawn edge, longest piece first. Reads the `M` and `C` of `board.cut`, on squares 100 wide. */
export function edgeOf(path: string, cell: number): { readonly x: readonly number[]; readonly y: readonly number[]; /** All the way round. */ readonly length: number } {
  const loops = path.split('M').slice(1).map((loop) => loop.replace('Z', '').split('C').map((part) => part.trim().split(/[\s,]+/).map(Number).slice(-2)));
  const longest = loops.reduce<number[][]>((a, b) => (b.length > a.length ? b : a), []);
  const [x, y] = [0, 1].map((k) => longest.map((p) => (p[k] * cell) / 100));
  return { x, y, length: x.reduce((sum, _, i) => sum + (i ? Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]) : 0), 0) };
}

/** The same edge, beginning at the point nearest to `near`, on squares 100 wide. */
export function beginAt({ x, y, length }: ReturnType<typeof edgeOf>, near: Point): ReturnType<typeof edgeOf> {
  // The last point is the first one again.
  const count = x.length - 1;
  if (count < 2) return { x, y, length };
  const off = (i: number) => Math.hypot(x[i] - near.x, y[i] - near.y);
  const first = x.slice(0, count).reduce((best, _, i) => (off(i) < off(best) ? i : best), 0);
  const turned = (all: readonly number[]) => Array.from({ length: count + 1 }, (_, i) => all[(first + i) % count]);
  return { x: turned(x), y: turned(y), length };
}

/** How many digits a score is drawn with. */
export const digitsOf = (score: number) => String(Math.max(0, Math.round(score))).length;

/**
 * How far the digit at a place, counted from the right, has turned in all, and with it the whole number down to there. `hundreds` are the ones that
 * have been added by themselves: they turn first, and then what is left turns. The number only ever grows on the way, and never passes where it is going.
 */
export function turned(rest: number, hundreds: number, place: number): number {
  'worklet';
  // Every score ends in a nought.
  if (!place) return 0;
  if (place === 1) return rest / 10;
  // A digit turns over with the last step of the one below it.
  const whole = Math.floor(rest / 100);
  let turns = whole + Math.max(0, (rest - whole * 100 - 90) / 10) + hundreds;
  for (let p = 2; p < place; p++) {
    const tens = Math.floor(turns / 10);
    turns = tens + Math.max(0, turns - tens * 10 - 9);
  }
  return turns;
}
