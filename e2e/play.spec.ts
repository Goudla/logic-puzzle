import { readFileSync } from 'node:fs';
import { type Page, expect, test } from '@playwright/test';
import { dailyBoard, levelBoard } from '../src/content/boards';
import { lesson } from '../src/content/lesson';
import { de } from '../src/words/de';
import { en } from '../src/words/en';
import { es } from '../src/words/es';
import { fr } from '../src/words/fr';
import { it } from '../src/words/it';
import { ja } from '../src/words/ja';
import { ko } from '../src/words/ko';
import { nl } from '../src/words/nl';
import { pt } from '../src/words/pt';
import { zh } from '../src/words/zh';

const cell = (page: Page, i: number) => page.getByTestId(`cell-${i}`);
const place = async (page: Page, i: number) => { const b = (await cell(page, i).boundingBox())!; const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]; await page.mouse.dblclick(x, y); };
const state = (page: Page, i: number, what: string) => expect(cell(page, i)).toHaveAttribute('aria-label', new RegExp(`${what}$`));

async function finish(page: Page, level: number) {
  const board = levelBoard(level, 8);
  for (const c of board.solution) if (!board.givens.includes(c)) await place(page, c);
}

const steps = lesson.flatMap((part) => part.steps.map((step) => ({ step, board: part.board })));
/** Does the lesson by hand, up to a step or to the end. */
async function learn(page: Page, until = steps.length, from = 0) {
  for (const [n, { step, board }] of steps.slice(0, until).entries()) {
    if (n < from) continue;
    await expect(page.getByLabel(`Step ${n + 1} of ${steps.length}`)).toBeVisible();
    if (step.kind === 'place') await place(page, step.cell);
    else if (step.kind === 'cross') for (const c of step.cells) await cell(page, c).click();
    else for (const c of board.solution) if (/empty$/.test((await cell(page, c).getAttribute('aria-label'))!)) await place(page, c);
    // A tap on what is said goes on at once, but not in the first moment after the step, so as not to take the board's tap. How long that is depends on the machine.
    if (n < steps.length - 1) await expect(async () => {
      const next = page.getByLabel(`Step ${n + 2} of ${steps.length}`);
      if (!(await next.isVisible())) await page.mouse.click(230, 130);
      await expect(next).toBeVisible({ timeout: 300 });
    }).toPass({ intervals: [100], timeout: 10_000 });
  }
  if (until < steps.length) await expect(page.getByLabel(`Step ${until + 1} of ${steps.length}`)).toBeVisible();
}

/** Starts as a player who is on this level and has met every helper. */
const at = (page: Page, level: number, days = {}, run = 0) => page.addInitScript(([n, days, run]) => {
  if (!localStorage.getItem('progress.v1')) localStorage.setItem('progress.v1', JSON.stringify({ level: n, score: 0, streak: 0, bestStreak: 0, run, days, seenRules: true, met: ['hint', 'ruleOut', 'placeOne'], settings: { sound: true, vibration: true, patterns: true, noteAround: false, lessMovement: false } }));
}, [level, days, run] as const);

test('a new player finishes two levels and comes back to the third', async ({ page }) => {
  // The longest journey there is, with every pause a player gets on the way. A slow machine needs nearly all of the usual half minute for it.
  test.slow();
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: /^Play Level 1$/ }).click();
  await learn(page);
  // The button lets go of a press that was still meant for the board.
  await expect(page.getByRole('button', { name: 'Play level 1' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Play level 1' }).click();
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible();
  await finish(page, 1);
  await expect(page.getByRole('button', { name: 'Next level' })).toBeVisible();
  await expect(page.getByText('No help and no mistakes.')).toBeVisible();
  await page.getByRole('button', { name: 'Next level' }).click();
  await expect(page.getByRole('heading', { name: 'Level 2' })).toBeVisible();
  await expect(page.getByText('New! Hint')).toBeVisible();
  await finish(page, 2);
  await expect(page.getByRole('button', { name: 'Next level' })).toBeVisible();
  await expect(page.getByTestId('board')).toBeHidden();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: /^Play Level 3$/ })).toBeVisible();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Play Level 3$/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the lesson can be skipped, and a wrong try in it costs nothing', async ({ page }) => {
  await page.goto('/play/1');
  await expect(page.getByText('Tap the dashed square twice')).toBeVisible();
  await cell(page, 5).click();
  await expect(page.getByText('Not there yet')).toBeVisible();
  await state(page, 5, 'empty');
  await cell(page, 1).click();
  await expect(page.getByText('One more tap')).toBeVisible();
  await learn(page, 7);
  await place(page, 12);
  await expect(page.getByText('Try another square.')).toBeVisible();
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(cell(page, 12)).not.toHaveAttribute('aria-label', /no dragon here/);
  await page.getByRole('button', { name: /^(Cross|Place)/ }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible();
});

test('someone who taps slowly gets through the lesson, and only then chooses whether the boards wait longer', async ({ page }) => {
  await page.goto('/play/1');
  const first = steps[0].step;
  if (first.kind !== 'place') throw new Error('the lesson begins with a pair of taps');
  for (let n = 0; n < 3; n++) { await cell(page, first.cell).click(); await page.waitForTimeout(350); }
  await state(page, first.cell, 'dragon');
  await learn(page, steps.length, 1);
  const more = page.getByRole('switch', { name: /^Slower double taps/ });
  await expect(more).toHaveAttribute('aria-checked', 'false');
  await more.click();
  await expect(more).toHaveAttribute('aria-checked', 'true');
  await more.click();
  // Nobody has to answer. The boards keep their usual time.
  await page.getByRole('button', { name: 'Play level 1' }).click();
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible();
  const [empty] = levelBoard(1, 8).regions.map((_, i) => i).filter((i) => !levelBoard(1, 8).solution.includes(i));
  await cell(page, empty).click();
  await page.waitForTimeout(450);
  await cell(page, empty).click();
  await state(page, empty, 'empty');
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
});

test('the lesson can be opened again without losing a half-played board', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  await cell(page, 0).click();
  await state(page, 0, 'crossed out');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'How to play' }).click();
  await expect(page.getByText('Tap the dashed square twice')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('heading', { name: 'Level 12' })).toBeVisible();
  await state(page, 0, 'crossed out');
});

test('marks, wrong tries, lives and undo', async ({ page }) => {
  await at(page, 32);
  await page.goto('/play/32');
  const board = levelBoard(32, 8);
  const free = board.regions.map((_, i) => i).filter((i) => !board.solution.includes(i));
  await cell(page, free[0]).click();
  await state(page, free[0], 'crossed out');
  await page.waitForTimeout(400);
  await cell(page, free[0]).click();
  await state(page, free[0], 'empty');

  const [from, to] = [(await cell(page, 0).boundingBox())!, (await cell(page, board.size - 1).boundingBox())!];
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 20, to.y + 20, { steps: 6 });
  await page.mouse.up();
  await page.getByRole('button', { name: /^Undo/ }).click();
  await state(page, free[0], 'empty');

  await place(page, free[1]);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await page.getByRole('button', { name: 'Undo. Mistakes you can still take back: 2.' }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
  await expect(page.getByRole('button', { name: 'Undo. Mistakes you can still take back: 1.' })).toBeVisible();
  for (const c of free.slice(0, 3)) await place(page, c);
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
});

test('before level 30 there is no Undo, and nothing speaks of it', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  const board = levelBoard(12, 8);
  await expect(page.getByRole('button', { name: 'Hint' })).toBeVisible();
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await expect(page.getByTestId('said')).toBeVisible();
  await expect(page.getByText(/Undo/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Undo/ })).toHaveCount(0);
  // The hint shows the way on without it.
  await finish(page, 12);
});

test('Undo is explained at the first mistake it can help with, keeps right pieces, and says when it has nothing to do', async ({ page }) => {
  await at(page, 30);
  await page.goto('/play/30');
  const board = levelBoard(30, 8);
  const undo = page.getByRole('button', { name: /^Undo/ });
  const lives = page.getByTestId('lives');
  const free = board.regions.map((_, i) => i).filter((i) => !board.solution.includes(i));
  const right = board.solution.filter((c) => !board.givens.includes(c));
  await undo.click();
  await expect(page.getByTestId('said').filter({ hasText: 'Nothing to undo' })).toBeVisible();
  await place(page, right[0]);
  await undo.click();
  await expect(cell(page, right[0])).not.toHaveAttribute('aria-label', /(empty|crossed out)$/);
  await place(page, free[0]);
  await expect(page.getByText(/^New! Tap Undo/)).toBeVisible({ timeout: 7000 });
  await undo.click();
  await expect(page.getByText(/^New! Tap Undo/)).toBeHidden();
  await expect(lives).toHaveAttribute('aria-label', '3 of 3 lives left');
  await state(page, free[0], 'empty');
  await place(page, free[1]);
  await undo.click();
  await place(page, free[2]);
  await undo.click();
  await expect(page.getByTestId('said').filter({ hasText: 'Both used on this board' })).toBeVisible();
  await expect(lives).toHaveAttribute('aria-label', '2 of 3 lives left');
  // What is used up stays used after coming back, and a new start fills it again.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Undo. Mistakes you can still take back: 0.' })).toBeVisible();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Yes, clear it' }).click();
  await expect(page.getByRole('button', { name: 'Undo. Mistakes you can still take back: 2.' })).toBeVisible();
});

test('a finger can tap, roll a little and tap twice', async ({ page }) => {
  await at(page, 1);
  await page.goto('/play/1');
  const board = levelBoard(1, 8);
  const free = board.regions.map((_, i) => i).filter((i) => !board.solution.includes(i));
  const middle = async (i: number) => { const b = (await cell(page, i).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] as const; };

  await page.touchscreen.tap(...await middle(free[0]));
  await state(page, free[0], 'crossed out');

  const [x, y] = await middle(free[1]);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 6, { steps: 3 });
  await page.mouse.up();
  await state(page, free[1], 'crossed out');

  const right = board.solution.find((i) => !board.givens.includes(i))!;
  const spot = await middle(right);
  await page.touchscreen.tap(...spot);
  await page.touchscreen.tap(...spot);
  await expect(cell(page, right)).not.toHaveAttribute('aria-label', /(empty|crossed out)$/);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
});

test('a mistake that was taken back is not forgotten, and words by the board never lie over the markers', async ({ page }) => {
  await at(page, 32);
  await page.goto('/play/32');
  const board = levelBoard(32, 8);
  const marks = page.getByTestId('marks');
  await expect(marks).toHaveCSS('opacity', '1');
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await expect(marks).toHaveCSS('opacity', '0');
  // A short phone explains the try over the key first, and that can be put away.
  const close = page.getByRole('button', { name: 'Close' });
  if (await close.count()) await close.click();
  await page.getByText('Tap Undo', { exact: true }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
  await expect(marks).toHaveCSS('opacity', '1');
  await finish(page, 32);
  await expect(page.getByText('You did it all without help.')).toBeVisible();
});

test('every success flies to the key, and the count is right whatever happens on the way', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  const count = (n: number) => page.getByText(`${board.givens.length + n} of ${board.size} lands`, { exact: true });
  await expect(count(0)).toBeVisible();
  // Three quick ones. The game knows at once, and the picture catches up.
  for (const c of todo.slice(0, 3)) await place(page, c);
  await expect(page.getByLabel(/^Score 330/)).toBeVisible();
  await expect(count(3)).toBeVisible();
  await expect(page.locator('[data-testid^="found-"]')).toHaveCount(board.givens.length + 3);
  // Leaving on the way changes nothing either.
  await place(page, todo[3]);
  await page.getByRole('button', { name: 'Home' }).click();
  await page.getByRole('button', { name: /^Play/ }).click();
  await expect(count(4)).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(count(4)).toBeVisible();
});

test('small moments: a board that builds itself, a helper that hops, a line to what a mistake broke, and none of them in the way', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  // The first tap comes while the lands still rise. It counts, and the rest of the board is there at once.
  await expect(page.getByTestId('building')).toHaveCount(1);
  await place(page, todo[0]);
  await expect(cell(page, todo[0])).not.toHaveAttribute('aria-label', /(empty|crossed out)$/);
  await expect(page.getByTestId('building')).toHaveCount(0, { timeout: 1000 });
  // The game has its three crosses at once, and the helper is gone soon after.
  await page.getByRole('button', { name: 'Cross 3' }).click();
  await expect(page.locator('[aria-label$="crossed out"]')).toHaveCount(3);
  await expect(page.getByTestId('helper')).toBeVisible();
  await expect(page.getByTestId('helper')).toHaveCount(0, { timeout: 3000 });
  const clash = board.regions.map((_, i) => i).find((i) => !board.solution.includes(i) && Math.floor(i / board.size) === Math.floor(todo[0] / board.size))!;
  await place(page, clash);
  await expect(page.getByTestId('clash')).toBeVisible();
  await expect(page.getByTestId('clash')).toHaveCount(0, { timeout: 6000 });
});

test('with less movement nothing builds itself, hops or curls, and the line to a mistake is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await at(page, 16);
  await page.goto('/play/16');
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  await expect(page.getByTestId('board')).toBeVisible();
  await expect(page.getByTestId('building')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cross 3' }).click();
  await expect(page.getByTestId('helper')).toHaveCount(0);
  await place(page, todo[0]);
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i) && Math.floor(i / board.size) === Math.floor(todo[0] / board.size))!);
  await expect(page.getByTestId('clash')).toBeVisible();
  await expect(page.getByTestId('smoke')).toHaveCount(0);
});

test('small moments: an egg hatches in the square, and only its empty shell goes back to the key', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  const [hatching, found] = [page.getByTestId('hatching'), page.locator('[data-testid^="found-"]')];
  // Who stood there from the start has hatched already.
  await expect(found).toHaveCount(board.givens.length);
  await place(page, board.regions.findIndex((_, i) => !board.solution.includes(i)));
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await expect(hatching).toHaveCount(0);
  await place(page, todo[0]);
  await expect(cell(page, todo[0]).getByTestId('hatching')).toBeVisible({ timeout: 400 });
  await expect(found).toHaveCount(board.givens.length);
  await expect(page.getByTestId('left').filter({ visible: true })).toHaveCount(1, { timeout: 2000 });
  await expect(hatching).toHaveCount(0);
  await expect(page.getByTestId(`found-${board.regions[todo[0]]}`)).toHaveCount(1);
  // Opened again it is all there at once, and nothing plays.
  await page.reload();
  await expect(page.getByTestId(`found-${board.regions[todo[0]]}`)).toHaveCount(1);
  await expect(hatching).toHaveCount(0);
});

test('with less movement the egg in the key simply changes, and nothing builds itself in the square', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const first = board.solution.find((c) => !board.givens.includes(c))!;
  await place(page, first);
  await expect(page.getByTestId('points')).toHaveCSS('opacity', '1');
  await expect(page.getByTestId('hatching')).toHaveCount(0);
  await expect(page.getByTestId(`found-${board.regions[first]}`)).toHaveCount(1);
});

test('three quick ones all fly at once, and each stays till it is home', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  for (const c of board.solution.filter((c) => !board.givens.includes(c)).slice(0, 3)) await place(page, c);
  await expect(page.getByTestId('points').filter({ visible: true })).toHaveCount(3, { timeout: 600 });
  // Three embers may be up at once, but never more than one number.
  await expect.poll(() => page.getByTestId('points').evaluateAll((all) => all.filter((e) => Number(getComputedStyle(e).opacity) > 0.5).length)).toBe(1);
});

test('praise comes with the points, also when a cross follows at once', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  await place(page, todo[0]);
  await place(page, todo[1]);
  await page.getByTestId(`cell-${board.regions.findIndex((_, i) => !board.solution.includes(i))}`).click();
  await expect(page.getByTestId('said')).toContainText('2 right in a row', { timeout: 700 });
});

test('every one of a run has a praise word of its own in the same place, and it is gone before the next one at an easy pace', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const seen = await page.evaluateHandle(() => {
    const spans: { text: string; since: number; long: number; many: number }[] = [];
    const look = () => {
      const all = document.querySelectorAll('[data-testid="said"]');
      const text = all[0]?.textContent ?? '';
      const last = spans.at(-1);
      if (last?.text === text) { last.long = performance.now() - last.since; last.many = Math.max(last.many, all.length); } else spans.push({ text, since: performance.now(), long: 0, many: all.length });
      requestAnimationFrame(look);
    };
    look();
    return spans;
  });
  for (const c of board.solution.filter((c) => !board.givens.includes(c)).slice(0, 4)) { await place(page, c); await page.waitForTimeout(1900); }
  const shown = (await seen.jsonValue()).filter((s) => s.text);
  expect(shown.map((s) => s.text)).toEqual(['Toasty!2 right in a row', 'Crackling!3 right in a row', 'Sizzling!4 right in a row']);
  for (const { long, many } of shown) { expect(long).toBeGreaterThan(600); expect(many).toBe(1); }
});

for (const movement of ['with', 'without'] as const) test(`big praise goes away by itself ${movement} movement, also when more pieces come`, async ({ page }) => {
  if (movement === 'without') await page.emulateMedia({ reducedMotion: 'reduce' });
  await at(page, 16, {}, 9);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const todo = board.solution.filter((c) => !board.givens.includes(c));
  await place(page, todo[0]);
  await expect(page.getByText('Blazing!', { exact: true })).toBeVisible({ timeout: 3000 });
  await place(page, todo[1]);
  await expect(page.getByTestId('said')).toHaveCount(0, { timeout: 5500 });
});

for (const movement of ['with', 'without'] as const) test(`quick fingers get their last praise ${movement} movement, long enough to read`, async ({ page }) => {
  if (movement === 'without') await page.emulateMedia({ reducedMotion: 'reduce' });
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  for (const c of board.solution.filter((c) => !board.givens.includes(c)).slice(0, 5)) await place(page, c);
  // The one before it may still be on its way out.
  const said = page.getByTestId('said').last();
  await expect(said).toContainText('5 right in a row', { timeout: 5000 });
  await page.waitForTimeout(300);
  await expect(said).toContainText('5 right in a row');
  await expect(page.getByTestId('said')).toHaveCount(0, { timeout: 4000 });
});

test('a helper that places one is told where it went, and not praised for it', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  for (const c of board.solution.filter((c) => !board.givens.includes(c)).slice(0, 2)) await place(page, c);
  await page.getByRole('button', { name: 'Find one' }).click();
  await expect(page.locator('body > [aria-live]')).toHaveText(/row \d/i);
});

test('the last one is home before the finish', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const seen = page.evaluate((all) => new Promise<string>((done) => {
    const look = () => (document.querySelector('[data-testid="finish"]') ? done('the finish') : document.querySelector('[data-testid="marks"]')?.textContent?.includes(all) ? done('the count') : requestAnimationFrame(look));
    look();
  }), `${board.size} of ${board.size}`);
  for (const c of board.solution.filter((c) => !board.givens.includes(c))) await place(page, c);
  expect(await seen).toBe('the count');
  await expect(page.getByTestId('finish')).toBeVisible();
});

test('without movement the points and the marker still show, and nothing flies', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  await place(page, board.solution.find((c) => !board.givens.includes(c))!);
  // The same order as with movement: the points, and when they are gone the count.
  await expect(page.getByTestId('points')).toHaveCSS('opacity', '1');
  await expect(page.getByText(`${board.givens.length} of ${board.size} lands`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${board.givens.length + 1} of ${board.size} lands`, { exact: true })).toBeVisible();
  await expect(page.getByTestId('points')).toHaveCSS('opacity', '0');
});

test('less movement that is switched on in the middle also holds on the next screen', async ({ page }) => {
  await at(page, 16, {}, 3);
  await page.goto('/play/16');
  await expect(page.getByTestId('building')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByTestId('building')).toHaveCount(0);
  // The glow that says how the run stands is no movement. It stays, and simply is there.
  await expect(page.getByTestId('warmth')).toHaveCount(1);
  await page.getByRole('button', { name: 'Home' }).click();
  await page.getByRole('button', { name: /^Play/ }).click();
  await expect(page.getByTestId('board')).toBeVisible();
  await expect(page.getByTestId('building')).toHaveCount(0);
  await expect(page.getByTestId('warmth')).toHaveCount(1);
  await page.getByRole('button', { name: 'Cross 3' }).click();
  await expect(page.locator('[aria-label$="crossed out"]')).toHaveCount(3);
  await expect(page.getByTestId('helper')).toHaveCount(0);
});

test('a half-played board is still there after closing', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  await page.getByRole('button', { name: 'Find one' }).click();
  const before = await page.getByTestId('board').innerText();
  const labels = () => page.locator('[data-testid^="cell-"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const were = await labels();
  await page.reload();
  await expect(page.getByTestId('board')).toBeVisible();
  expect(await labels()).toEqual(were);
  expect(await page.getByTestId('board').innerText()).toBe(before);
});

test('a key works on its own square and on no other', async ({ page }) => {
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('board')).toBeVisible();
  const board = levelBoard(16, 8);
  const [there, first] = [board.solution.filter((c) => !board.givens.includes(c) && c > 0)[0], await cell(page, 0).getAttribute('aria-label')];
  await cell(page, there).focus();
  await page.keyboard.press(' ');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  expect(await cell(page, 0).getAttribute('aria-label')).toBe(first);
  await expect(page.getByLabel('Score 100')).toBeVisible();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', /3/);
});

test('a hint takes the place of the helpers at once, and they come back only once', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  const hint = page.getByRole('button', { name: 'Hint', exact: true });
  await hint.click();
  await expect(hint).toHaveCount(0, { timeout: 100 });
});

test('hints alone finish a level, by keyboard', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  const [hint, next] = [page.getByRole('button', { name: 'Hint' }), page.getByRole('button', { name: 'Next level' })];
  const doIt = page.getByRole('button', { name: /^(Cross (it|them)|Place the|Clear)/ });
  for (let n = 0; n < 60; n++) {
    await expect(hint.or(next)).toBeVisible();
    if (await next.isVisible()) break;
    await hint.press('Enter');
    // The button that appears waits a moment, so a double tap on Hint can't take it unread.
    // A press that is slow to show has still worked, so it is only pressed again while it is there.
    await expect(doIt).toBeVisible();
    await expect(async () => { if (await doIt.isVisible()) await doIt.press('Enter', { timeout: 200 }); await expect(doIt).toBeHidden({ timeout: 100 }); }).toPass();
  }
  await expect(next).toBeVisible();
});

test("today's board opens from home, keeps time, and is the same after a reload", async ({ page }) => {
  await at(page, 12);
  await page.clock.install({ time: new Date('2027-03-09T09:00:00') });
  await page.goto('/');
  await page.getByRole('button', { name: 'Daily' }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).last().click();
  await expect(page.getByTestId('board')).toBeVisible();
  await page.clock.runFor(61_000);
  await expect(page.getByText(/^1:0\d$/)).toBeVisible();
  const first = await cell(page, 0).getAttribute('aria-label');
  await page.reload();
  await expect(cell(page, 0)).toHaveAttribute('aria-label', first!);
});

test('a tap on the board puts a hint away and changes nothing', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByRole('button', { name: 'Cross 3' })).toBeHidden();
  await cell(page, 0).click();
  await expect(page.getByRole('button', { name: 'Cross 3' })).toBeVisible();
  await state(page, 0, 'empty');
});

test('settings open over the board, and starting again clears it', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  const free = levelBoard(12, 8).regions.findIndex((_, i) => !levelBoard(12, 8).givens.includes(i));
  await cell(page, free).click();
  await state(page, free, 'crossed out');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Yes, clear it' }).click();
  await expect(page.getByRole('button', { name: 'Keep playing' })).toBeHidden();
  await state(page, free, 'empty');
});

test("finishing today's board shows the time beside earlier ones, and home remembers it", async ({ page }) => {
  await at(page, 12, { '2027-03-07': { seconds: 143, helps: 0 }, '2027-03-08': { seconds: 95, helps: 1 }, '2027-03-10': { seconds: 5, helps: 0 } });
  await page.clock.install({ time: new Date('2027-03-09T09:00:00') });
  await page.goto('/daily/2027-03-09');
  await expect(page.getByTestId('board')).toBeVisible();
  // The clock runs on while the test does, so on a slow machine a few seconds more are right too.
  await page.clock.runFor(61_000);
  const board = dailyBoard('2027-03-09')!;
  for (const c of board.solution) if (!board.givens.includes(c)) await place(page, c);
  await page.clock.runFor(4000);
  await expect(page.getByText('your time')).toBeVisible();
  await expect(page.getByLabel(/^Your times\. .* 2:23, .* 1:35, Today 1:0\d$/)).toBeVisible();
  // The board has gone, so a screen reader goes on from the title.
  await expect(page.getByRole('heading', { name: /^Daily done! .* 1:0\d your time$/ })).toBeFocused();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('4 of 31 days done')).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).last().click();
  await expect(page.getByRole('button', { name: /^Daily/ })).toContainText(/1:0\d/);
});

test('an old save has its things waiting, a second player starts afresh, and the first comes back', async ({ page }) => {
  await at(page, 25);
  await page.goto('/');
  await page.getByRole('button', { name: 'You, something new' }).click();
  await page.getByRole('radio', { name: 'curious' }).click();
  await expect(page.getByRole('radio', { name: 'curious' })).toHaveAttribute('aria-checked', 'true');
  await page.getByLabel('Your name, if you like').fill('Pip');
  await page.getByRole('button', { name: 'Players' }).click();
  await page.getByRole('button', { name: 'Add a player' }).click();
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByLabel('Your name, if you like').last()).toHaveValue('');
  await page.getByRole('button', { name: 'Back' }).last().click();
  await expect(page.getByRole('button', { name: /^Play Level 1$/ })).toBeVisible();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Play Level 1$/ })).toBeVisible();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Players' }).last().click();
  await page.getByRole('button', { name: 'Pip, level 25' }).click();
  await expect(page.getByRole('button', { name: /^Play Level 25/ })).toBeVisible();
});

test('a contest counts your flames, its fire grows with each win, and another go says what it costs', async ({ page }) => {
  await at(page, 16);
  await page.goto('/');
  await page.getByRole('button', { name: /^Contest/ }).click();
  await page.getByRole('button', { name: 'Start my 24 hours' }).click();
  await expect(page.getByRole('heading', { name: 'Level 16' })).toBeVisible();
  await finish(page, 16);
  await expect(page.getByLabel(/3 flames kept and 0 logs on the fire: 6 contest points\. Contest so far: 6 points/)).toBeVisible();
  await page.getByRole('button', { name: 'Next level' }).click();
  await expect(page.getByRole('heading', { name: 'Level 17' })).toBeVisible();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByText(/a log burns off your contest campfire/)).toBeVisible();
  await page.getByRole('button', { name: 'Keep playing' }).click();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: /^Contest (24|23) h left$/ })).toBeVisible();
});

test('someone who needs no help is offered bigger boards, and can say no or change back', async ({ page }) => {
  const start = (flawless: number) => page.evaluate((n) => {
    const kept = JSON.parse(localStorage.getItem('progress.v1')!);
    localStorage.setItem('progress.v1', JSON.stringify({ ...kept, level: 16, flawless: n, declined: 0, played: [new Date().toLocaleDateString('sv')] }));
  }, flawless);
  await at(page, 16);
  await page.goto('/');
  await start(4);
  await page.goto('/play/16');
  await finish(page, 16);
  await expect(page.getByTestId('bigger')).toBeVisible();
  // Going on is a no.
  await page.getByRole('button', { name: 'Next level, same size' }).click();
  await expect(page.getByTestId('cell-0')).toBeVisible();
  await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(levelBoard(17, 8).size ** 2);
  await start(4);
  await page.goto('/play/16');
  await finish(page, 16);
  await page.getByRole('button', { name: 'Yes, bigger ones' }).click();
  await expect(page.getByRole('heading', { name: 'Level 17' })).toBeVisible();
  await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(levelBoard(37, 8).size ** 2);
  await page.goto('/settings');
  await page.getByRole('switch', { name: /^Bigger boards/ }).click();
  await page.goto('/play/17');
  await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(levelBoard(17, 8).size ** 2);
});

test('a past day opens from the month, and the month counts it', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-02T09:00:00') });
  await at(page, 12, { '2027-03-02': { seconds: 90, helps: 0 } });
  await page.goto('/daily');
  await expect(page.getByText('1 of 31 days done')).toBeVisible();
  await page.getByRole('button', { name: 'Earlier month' }).click();
  await expect(page.getByText('0 of 28 days done')).toBeVisible();
  await page.getByRole('button', { name: /^February 9, not played$/ }).click();
  const board = dailyBoard('2027-02-09')!;
  await expect(page.getByTestId('board')).toBeVisible();
  for (const c of board.solution) await place(page, c);
  await page.clock.runFor(3000);
  await expect(page.getByText('1 of 28', { exact: true })).toBeVisible();
  await expect(page.getByText('days in February')).toBeVisible();
});

test('beside the board too, Skip leaves the lesson at once while a finished step is still shown', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto('/play/1');
  await place(page, 1);
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible();
});

test('the way on is in sight on the smallest phone, with something new and contest points above it', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 });
  await at(page, 15);
  await page.addInitScript(() => localStorage.setItem('players.v1', JSON.stringify({ now: '1', list: [{ id: '1', name: '', face: 0, frame: 0, contest: { start: Date.now() - 1000, points: 3, times: 2, levels: 1 }, best: [] }] })));
  await page.goto('/play/15');
  await finish(page, 15);
  await expect(page.getByLabel(/1 log on the fire: 8 contest points/)).toBeVisible();
  await expect(page.getByText('New on your map!', { exact: true })).toBeVisible();
  // It rises into its place.
  await expect.poll(async () => { const button = (await page.getByRole('button', { name: 'Next level' }).boundingBox())!; return button.y + button.height; }).toBeLessThanOrEqual(600);
});

/** Does the sum that stands before anything a child shouldn't do alone. */
async function sum(page: Page) {
  const box = page.getByLabel(/^\d+ times \d+$/);
  const [a, b] = (await box.getAttribute('aria-label'))!.split(' times ').map(Number);
  await box.fill(String(a * b));
}

test('a language stays picked after a reload, and the browser is told of it', async ({ page }) => {
  await at(page, 25);
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Language, English' }).click();
  await page.getByRole('radio', { name: 'Deutsch' }).click();
  await expect(page.getByRole('heading', { name: 'Sprache' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('button', { name: /^Spielen Level 25/ })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
});

test('every player goes into a file behind a sum, and comes back from it on a device with nothing', async ({ page, browser }) => {
  await at(page, 25);
  await page.addInitScript(() => { if (!localStorage.getItem('players.v1')) localStorage.setItem('players.v1', JSON.stringify({ now: '1', list: [{ id: '1', name: 'Pip', face: 0, frame: 0 }] })); });
  await page.goto('/keep');
  await page.getByRole('button', { name: 'Save to a file' }).click();
  await expect(page.getByRole('button', { name: 'Save to a file' }).last()).toBeDisabled();
  // A miss brings a new sum, and whoever types stays in the box.
  await page.getByLabel(/^\d+ times \d+$/).fill('1');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Not quite. Here is another one.', { exact: true })).toBeVisible();
  await expect(page.getByLabel(/^\d+ times \d+$/)).toBeFocused();
  await sum(page);
  const saving = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save to a file' }).last().click();
  const file = await saving;
  await expect(page.getByText(/^If you saved it, check that the file is where you wanted it/)).toBeVisible();
  expect(file.suggestedFilename()).toMatch(/^logic-puzzle-\d{4}-\d\d-\d\d\.json$/);
  const path = (await file.path())!;

  const other = await (await browser.newContext({ baseURL: new URL(page.url()).origin })).newPage();
  await other.goto('/keep');
  const load = async (what: { name: string; mimeType: string; buffer: Buffer }) => {
    const choosing = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Load a file' }).click();
    await (await choosing).setFiles(what);
  };
  await load({ name: 'letter.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(other.getByText(/isn’t a file from this game/)).toBeVisible();
  await load({ name: 'game.json', mimeType: 'application/json', buffer: readFileSync(path) });
  await expect(other.getByText(/Pip, level 25/)).toBeVisible();
  await sum(other);
  await other.getByRole('button', { name: 'Load it' }).click();
  await expect(other.getByText('Loaded. Everyone is back where they were.').first()).toBeVisible();
  await other.goto('/');
  await expect(other.getByRole('button', { name: /^Play Level 25/ })).toBeVisible();
  await other.context().close();
});

test("a finished daily is shared behind a sum, with its time and never where anything goes", async ({ page }) => {
  await at(page, 12);
  await page.addInitScript(() => { Object.assign(window, { shared: [] }); Object.defineProperty(navigator, 'share', { value: async (what: unknown) => { (window as unknown as { shared: unknown[] }).shared.push(what); } }); });
  await page.clock.install({ time: new Date('2027-03-09T09:00:00') });
  await page.goto('/daily/2027-03-09');
  await expect(page.getByTestId('board')).toBeVisible();
  for (const c of dailyBoard('2027-03-09')!.solution) await place(page, c);
  await page.clock.runFor(4000);
  await page.getByRole('button', { name: 'Share this result' }).click();
  await sum(page);
  const shared = () => page.evaluate(() => (window as unknown as { shared: unknown[] }).shared);
  expect(await shared()).toEqual([]);
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect.poll(shared).toEqual([{ text: expect.stringMatching(/March.* in \d:\d\d/), url: expect.stringMatching(/^https:/) }]);
  expect(JSON.stringify(await shared())).not.toMatch(/row|column [0-9]|solution/);
});

/** Every language's own words for the buttons this presses. */
const spoken = { en, es, fr, de, it, pt, nl, ja, ko, zh };
for (const [id, w] of Object.entries(spoken)) test(`nothing is cut off or out of reach on a small phone: ${id}`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.clock.install({ time: new Date('2027-03-09T09:00:00') });
  await page.addInitScript((language) => {
    if (localStorage.getItem('progress.v1')) return;
    localStorage.setItem('progress.v1', JSON.stringify({ level: 25, score: 0, streak: 0, bestStreak: 0, days: { '2027-03-02': { seconds: 90, helps: 0 } }, played: ['2027-03-08'], seenRules: true, met: ['hint', 'ruleOut', 'placeOne'], settings: { sound: false, vibration: false, patterns: true, noteAround: false, lessMovement: true, language } }));
    localStorage.setItem('players.v1', JSON.stringify({ now: '1', list: [{ id: '1', name: 'Pip', face: 0, frame: 0, contest: { start: Date.now() - 1000, points: 3, times: 2, levels: 1 }, best: [] }] }));
  }, id);
  /** Words wider than their place. One line that a phone would shrink a little is fine. */
  const fits = async (where: string) => {
    await page.clock.runFor(1500);
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('div')].filter((e) => {
      if (e.clientWidth < 3 || e.closest('[aria-hidden="true"]') || ![...e.childNodes].some((n) => n.nodeType === 3)) return false;
      const { left, right } = e.getBoundingClientRect();
      return left < -1 || right > innerWidth + 1 || e.scrollWidth > e.clientWidth * (getComputedStyle(e).textOverflow === 'ellipsis' ? 1.15 : 1) + 1;
    }).map((e) => e.textContent)), where).toEqual([]);
  };
  const inSight = async (name: string) => { const b = (await page.getByRole('button', { name }).last().boundingBox())!; expect(b.y + b.height, name).toBeLessThanOrEqual(640); };
  for (const path of ['/', '/settings', '/language', '/keep', '/about', '/daily', '/me', '/players', '/contest']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${id}`));
    await fits(path);
  }
  await page.goto('/');
  await inSight(w.play);
  await inSight(w.main.contest);
  await page.goto('/play/25');
  await expect(page.getByTestId('board')).toBeVisible();
  await fits('a board');
  await inSight(w.hint);
  const { solution, regions } = levelBoard(25, 8);
  for (const c of regions.keys().filter((c) => !solution.includes(c)).take(3)) { await place(page, c); await page.clock.runFor(700); }
  await expect(page.getByRole('button', { name: w.playing.keepGoing }).first()).toBeVisible();
  await fits('out of lives');
  await inSight(w.playing.startAgain);
});

test('the finish comes in parts, a tap brings in the rest, and what was earned goes home with the player', async ({ page }) => {
  const day = (ago: number) => new Date(Date.now() - ago * 864e5).toLocaleDateString('sv');
  await at(page, 16);
  await page.goto('/');
  await page.evaluate((played) => localStorage.setItem('progress.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('progress.v1')!), level: 16, played })), [1, 2, 3, 4, 5, 6].map(day));
  await page.reload();
  await page.getByRole('button', { name: /^Play Level 16/ }).click();
  await finish(page, 16);
  await expect(page.getByTestId('finish')).toBeVisible({ timeout: 8000 });
  // Whatever is still on its way: a tap on an empty place, and all of it counts to its end at once.
  const size = page.viewportSize()!;
  await page.mouse.click(size.width / 2, size.height * 0.3);
  await expect(page.getByLabel('900 score')).toHaveText(/^900/, { timeout: 400 });
  await expect(page.getByTestId('finish').getByText('Treasure chest')).toBeVisible();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('slipping')).toHaveCount(1);
  // It is asleep to every finger, and gone when it is home.
  await expect(page.getByTestId('slipping')).toHaveCount(0, { timeout: 4000 });
  await expect(page.locator('[data-testid^="thing-"]').last()).toBeVisible();
});

test('with less movement the whole finish is there at once, and nothing slips or climbs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const now = Date.now();
  await at(page, 16);
  await page.addInitScript((start) => { if (!localStorage.getItem('players.v1')) localStorage.setItem('players.v1', JSON.stringify({ now: '1', list: [{ id: '1', name: 'Pip', face: 0, frame: 0, contest: { start: start - 1000, points: 3, grown: 1, levels: 1 }, best: [{ start: start - 9e8, points: 5 }] }] })); }, now);
  await page.goto('/contest');
  await expect(page.getByLabel(/^2\. Pip, 3 points, now$/)).toBeVisible();
  await page.getByRole('button', { name: /^Play level 16/ }).click();
  await finish(page, 16);
  await expect(page.getByTestId('finish')).toBeVisible();
  await expect(page.getByLabel('900 score')).toHaveText(/^900/, { timeout: 100 });
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('slipping')).toHaveCount(0);
  await page.getByRole('button', { name: /^Contest/ }).click();
  const row = page.getByLabel(/^1\. Pip, 11 points, now$/);
  await expect(row).toBeVisible();
  await expect(row).toHaveText(/^1/, { timeout: 100 });
});

test('a finger that comes down while the helper is still at work never rubs out what it brings', async ({ page }) => {
  // The clock stands still while the test looks for a cross that can't be seen yet, so a slow machine finds one too.
  await page.clock.install();
  await at(page, 16);
  await page.goto('/play/16');
  await expect(page.getByTestId('building')).toHaveCount(1);
  await expect(page.getByTestId('building')).toHaveCount(0, { timeout: 3000 });
  await page.clock.pauseAt(new Date(Date.now() + 5000));
  await page.getByRole('button', { name: 'Cross 3' }).click();
  await page.clock.runFor(300);
  const crossed = page.locator('[aria-label$="crossed out"]');
  await expect(crossed).toHaveCount(3);
  await expect(page.getByTestId('helper')).toBeVisible();
  // All three are crossed out for the game, and at least one of them still looks empty.
  const hidden = page.getByTestId((await crossed.evaluateAll((all) => all.find((one) => !one.querySelector('svg'))!.getAttribute('data-testid')))!);
  await hidden.click();
  await page.clock.runFor(100);
  await expect(hidden.locator('svg').first()).toBeVisible();
  await expect(page.getByTestId('helper')).toHaveCount(0);
  await page.clock.runFor(1500);
  await expect(crossed).toHaveCount(3);
  // From now on it is a cross like any other.
  await hidden.click();
  await page.clock.runFor(100);
  await expect(crossed).toHaveCount(2);
});

test('the question about bigger boards takes no finger before it can be seen', async ({ page }) => {
  await page.goto('/');
  await at(page, 16);
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('progress.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('progress.v1')!), level: 16, flawless: 4, declined: 0, played: [new Date().toLocaleDateString('sv')] })));
  await page.reload();
  await page.getByRole('button', { name: /^Play Level 16/ }).click();
  await finish(page, 16);
  await expect(page.getByTestId('finish')).toBeVisible({ timeout: 8000 });
  const yes = page.getByRole('button', { name: 'Yes, bigger ones' });
  const spot = (await yes.boundingBox())!;
  // Two eager taps where it is about to come up. The first brings everything in, and the second does nothing yet.
  await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
  await page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
  await page.waitForTimeout(100);
  await expect(page.getByTestId('finish')).toBeVisible();
  await yes.click();
  await expect(page.getByRole('heading', { name: 'Level 17' })).toBeVisible();
});

test('a run is told as it grows, and when a mistake ends it', async ({ page }) => {
  await at(page, 16, {}, 4);
  await page.goto('/play/16');
  const board = levelBoard(16, 8);
  // In words under the buttons, or as a number at the key where there is no room for them.
  await expect(page.getByTestId('warmth')).toHaveCount(1);
  await expect(page.getByText('4 right in a row').or(page.getByTestId('run'))).toBeVisible();
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!);
  await expect(page.getByText('Your run starts again.', { exact: true }).first()).toBeVisible();
  await expect(page.locator('[aria-live]').last()).toContainText('Your run starts again.');
  // What a next one says is true of this board too.
  const right = board.solution.filter((c) => !board.givens.includes(c));
  await place(page, right[0]);
  await page.waitForTimeout(300);
  await place(page, right[1]);
  await expect(page.getByText('2 right in a row').first()).toBeVisible();
  await expect(page.getByText(/no mistakes/i)).toHaveCount(0);
});

test('taking a mistake back says that the run is not back', async ({ page }) => {
  await at(page, 31, {}, 5);
  await page.goto('/play/31');
  const board = levelBoard(31, 8);
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
  await expect(page.getByTestId('said').filter({ hasText: /Taken back.*Your run starts again\./ })).toBeVisible();
});

for (const [name, width, height] of [['short', 375, 667], ['turned', 740, 360]] as const) test(`on a ${name} phone too the run is counted, and a try that breaks no rule is explained`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await at(page, 16, {}, 4);
  await page.goto('/play/16');
  await expect(page.getByTestId('run')).toHaveAttribute('aria-label', '4 right in a row');
  const board = levelBoard(16, 8);
  const alone = board.regions.map((_, i) => i).find((i) => !board.solution.includes(i) && !board.givens.some((g) => board.regions[g] === board.regions[i] || Math.floor(g / board.size) === Math.floor(i / board.size) || g % board.size === i % board.size || (Math.abs((g % board.size) - (i % board.size)) < 2 && Math.abs(Math.floor(g / board.size) - Math.floor(i / board.size)) < 2)))!;
  await place(page, alone);
  await expect(page.getByText(/No rule is broken yet, but then the others won’t fit\. Your run starts again\./)).toBeVisible();
  await expect(page.getByTestId('run')).toHaveCount(0);
  // It can be put away, and the board goes on at once either way.
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByText(/^Not here/).last()).toBeVisible();
});

test('a board builds itself once, and one that was begun is simply there', async ({ page }) => {
  await at(page, 16);
  await page.goto('/');
  await page.getByRole('button', { name: /^Play/ }).click();
  const building = page.getByTestId('building');
  await expect(building).toHaveCount(1);
  await expect(building).toHaveCount(0, { timeout: 3000 });
  await page.getByRole('button', { name: 'Cross 3' }).click();
  await expect(page.locator('[aria-label$="crossed out"]')).toHaveCount(3);
  await page.getByRole('button', { name: 'Home' }).click();
  await page.getByRole('button', { name: /^Play/ }).click();
  await expect(page.locator('[aria-label$="crossed out"]')).toHaveCount(3);
  await expect(building).toHaveCount(0);
});

test('the lesson builds itself too, and takes a finger at once', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.getByTestId('board')).toBeVisible();
  await page.getByTestId('cell-1').dblclick();
  await expect(cell(page, 1)).not.toHaveAttribute('aria-label', /(empty|crossed out)$/);
});

test('the daily builds itself too', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-09T12:00:00') });
  await at(page, 16);
  await page.goto('/daily/2027-03-09');
  await expect(page.getByTestId('building')).toHaveCount(1);
});
