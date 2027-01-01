import { expect, test } from 'vitest';
import { levelBoard } from '../src/content/boards';
import { BONUS, goOn, note, place, restart, start, undo } from '../src/engine/session';
import { layout } from '../src/features/play/fit';
import { NOTHING_SEEN, POP, at, flightOf, follow, plan, sizeOf, turned } from '../src/features/play/story';

const board = levelBoard(16, 8);
const right = board.solution.filter((c) => !board.givens.includes(c));
const wrong = board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!;

test('a success is told once, with what it was worth and which one it is', () => {
  let session = start(board);
  let seen = follow(NOTHING_SEEN, session);
  expect(seen.stories).toEqual([]);
  session = place(session, right[0]);
  seen = follow(seen, session);
  expect(seen.stories).toEqual([{ id: 1, cell: right[0], region: board.regions[right[0]], points: 100, settles: false, others: board.givens, place: 0, nth: board.givens.length + 1 }]);
  expect(follow(seen, session)).toBe(seen);
  // Three quick ones are three stories at once, and crosses in between change nothing.
  session = place(place(note(session, [wrong], true), right[1]), right[2]);
  seen = follow(follow(follow(seen, place(note(place(start(board), right[0]), [wrong], true), right[1])), session), session);
  expect(seen.stories.map((s) => s.nth - board.givens.length)).toEqual([1, 2, 3]);
  // Each has a place of its own, and says what it is worth.
  expect(seen.stories.map((s) => s.place)).toEqual([0, 1, 2]);
  expect(seen.stories.map((s) => s.points)).toEqual([100, 110, 120]);
});

test('a mistake taken back leaves the stories alone, and a new start ends them', () => {
  const one = place(start(board), right[0]);
  const two = place(one, right[1]);
  const seen = follow(follow(follow(NOTHING_SEEN, start(board)), one), two);
  expect(seen.stories).toHaveLength(2);
  expect(follow(seen, undo(place(two, wrong))).stories.map((s) => s.cell)).toEqual([right[0], right[1]]);
  expect(follow(seen, restart(two)).stories).toEqual([]);
  expect(follow(seen, start(levelBoard(17, 8))).stories).toEqual([]);
  expect(follow(seen, null)).toBe(NOTHING_SEEN);
});

test('a wrong try tells nothing, help is worth nothing, and the last piece leaves out what the lives bring', () => {
  const missed = place(start(board), wrong);
  expect(follow(follow(NOTHING_SEEN, start(board)), missed).stories).toEqual([]);
  expect(follow(follow(NOTHING_SEEN, start(board)), goOn(missed)).stories).toEqual([]);
  expect(follow(follow(NOTHING_SEEN, start(board)), place(start(board), right[0], { helped: true })).stories[0].points).toBe(0);
  const nearly = right.slice(0, -1).reduce((s, c) => place(s, c), start(board));
  const done = place(nearly, right.at(-1)!);
  expect(done.score - nearly.score).toBeGreaterThan(BONUS * done.lives);
  expect(follow(follow(NOTHING_SEEN, nearly), done).stories[0]).toMatchObject({ points: done.score - nearly.score - BONUS * done.lives, nth: board.size });
});

/** A small phone, a usual one, a tablet, and each on its side. */
const screens = [[360, 616], [390, 763], [768, 1000], [740, 360], [1000, 768]] as const;

test.each(screens)('on a screen of %i by %i every ember leaves its square, bends, stays in sight and lands on its marker', (width, height) => {
  for (const size of [4, 5, 6, 8, 10]) {
    const { board: wide, beside } = layout(width, height, { margin: 7, below: 26 });
    const box = beside ? { x: 20, y: (height - wide) / 2, width: wide, height: wide } : { x: (width - wide) / 2, y: 190, width: wide, height: wide };
    const cell = wide / size;
    const columns = Math.ceil(size / 2);
    for (let i = 0; i < size * size; i += 1) {
      const piece = { x: box.x + ((i % size) + 0.5) * cell, y: box.y + (Math.floor(i / size) + 0.74) * cell };
      for (let r = 0; r < size; r++) {
        const key = beside ? { x: box.x + wide + 150, y: 90 } : { x: width - 150, y: 110 };
        const marker = { x: key.x + (r % columns) * 26, y: key.y + Math.floor(r / columns) * 26, width: 23, height: 23 };
        const { flight } = flightOf(piece, marker, { width, height });
        expect(at(flight, 0)).toEqual(piece);
        const end = at(flight, 1);
        expect([end.x, end.y]).toEqual([marker.x + 11.5, marker.y + 11.5]);
        const way = Array.from({ length: 21 }, (_, k) => at(flight, k / 20));
        for (const { x, y } of way) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(width); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(height); }
        // How far it is from a straight line, at its furthest.
        const [dx, dy] = [end.x - piece.x, end.y - piece.y];
        const off = Math.max(...way.map(({ x, y }) => Math.abs((x - piece.x) * dy - (y - piece.y) * dx) / Math.hypot(dx, dy)));
        expect(off).toBeGreaterThan(6);
      }
    }
  }
});

test.each(screens)('on a screen of %i by %i the points stay whole and clear of the key, and the ember goes round them', (width, height) => {
  const { board: wide, beside } = layout(width, height, { margin: 7, below: 26 });
  const box = { x: beside ? 20 : (width - wide) / 2, y: beside ? 12 : 190, width: wide, height: wide };
  let covered = 0;
  for (const size of [4, 6, 10]) for (let i = 0; i < size * size; i++) {
    const large = sizeOf({ width, height }, size);
    const words = { width: large * 2.3, height: large * 1.16 };
    const marker = { x: beside ? box.x + wide + 150 : width - 100, y: 110, width: 23, height: 23 };
    const { points: { x, y }, flight } = plan(i, [], size, box, marker, { width, height }, words);
    // All of it, also at the top of its pop.
    const more = (words.width * (POP - 1)) / 2;
    expect(x - more).toBeGreaterThanOrEqual(8);
    expect(x + words.width + more).toBeLessThanOrEqual(width - 8);
    expect(y).toBeGreaterThan(box.y - 12);
    // Straight above its square, unless the screen ends there.
    const middle = box.x + ((i % size) + 0.5) * (wide / size);
    if (middle - words.width / 2 - more > 8 && middle + words.width / 2 + more < width - 8) expect(x + words.width / 2).toBeCloseTo(middle);
    // The light leaves the key as the number goes, so only its way to the next-to-last sixth matters: there it is home.
    if (Array.from({ length: 6 }, (_, k) => at(flight!, 1 - k / 29)).filter((p) => p.x > x && p.x < x + words.width && p.y > y + 6 && p.y < y + words.height - 6).length > 1) covered++;
  }
  expect(covered).toBe(0);
});

test('the score turns its hundreds first and then the rest, and never shows more than it has or less than it had', () => {
  const shown = (rest: number, hundreds: number) => [3, 2, 1, 0].reduce((sum, place) => sum + (((Math.round(turned(rest, hundreds, place)) % 10) + 10) % 10) * 10 ** place, 0);
  for (const [from, to] of [[0, 100], [540, 700], [910, 1080], [990, 1100], [1480, 1650], [850, 900]]) {
    const [by, left] = [Math.floor((to - from) / 100), (to - from) % 100];
    const way = [...Array.from({ length: 21 }, (_, k) => shown(from, (by * k) / 20)), ...Array.from({ length: 21 }, (_, k) => shown(from + (left * k) / 20, by))];
    expect([way[0], way.at(-1)]).toEqual([from, to]);
    way.forEach((now, k) => { expect(now).toBeGreaterThanOrEqual(way[Math.max(0, k - 1)]); });
  }
  // Taken back, half a hundred at a time.
  expect(shown(-10, 4)).toBe(390);
});

test('the light goes round the points and the other pieces where there is a way', () => {
  const [piece, marker, screen] = [{ x: 330, y: 560 }, { x: 330, y: 110, width: 23, height: 23 }, { width: 390, height: 763 }];
  const inside = (box: { x: number; y: number; width: number; height: number }) => Array.from({ length: 21 }, (_, k) => at(flightOf(piece, marker, screen, [box]).flight, k / 20)).filter(({ x, y }) => x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height).length;
  for (const y of [300, 360, 420, 480]) expect(inside({ x: 300, y, width: 60, height: 40 })).toBe(0);
  // The points right above a square in the corner.
  expect(inside({ x: 270, y: 490, width: 110, height: 50 })).toBeLessThan(2);
});
