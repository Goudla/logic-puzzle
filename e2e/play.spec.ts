import { type Page, expect, test } from '@playwright/test';
import { levelBoard } from '../src/content/boards';

const cell = (page: Page, i: number) => page.getByTestId(`cell-${i}`);
const place = async (page: Page, i: number) => { const b = (await cell(page, i).boundingBox())!; const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]; await page.mouse.dblclick(x, y); };
const state = (page: Page, i: number, what: string) => expect(cell(page, i)).toHaveAttribute('aria-label', new RegExp(`${what}$`));

async function finish(page: Page, level: number) {
  const board = levelBoard(level, 8);
  for (const c of board.solution) if (!board.givens.includes(c)) await place(page, c);
}

test('a new player finishes two levels and comes back to the third', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Play level 1' }).click();
  await finish(page, 1);
  await expect(page.getByRole('button', { name: 'Next level' })).toBeVisible();
  // A short screen leaves this line out to keep the whole board in view.
  if (page.viewportSize()!.height >= 720) await expect(page.getByText('No help and no mistakes.')).toBeVisible();
  await page.getByRole('button', { name: 'Next level' }).click();
  await expect(page.getByRole('heading', { name: 'Level 2' })).toBeVisible();
  await finish(page, 2);
  await expect(page.getByRole('button', { name: 'Next level' })).toBeVisible();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: 'Play level 3' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Play level 3' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the first level teaches itself and can be skipped', async ({ page }) => {
  await page.goto('/play/1');
  await expect(page.getByText('Tap the marked squares')).toBeVisible();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText('Tap the marked squares')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Hint' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Hint' })).toBeVisible();
});

test('marks, wrong tries, lives and undo', async ({ page }) => {
  await page.goto('/play/1');
  await page.getByRole('button', { name: 'Skip' }).click();
  const board = levelBoard(1, 8);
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
  await page.getByRole('button', { name: 'Undo' }).click();
  await state(page, free[0], 'empty');

  await place(page, free[1]);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
  for (const c of free.slice(0, 3)) await place(page, c);
  await page.getByRole('button', { name: 'Keep going' }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
});

test('a finger can tap, roll a little and tap twice', async ({ page }) => {
  await page.goto('/play/1');
  await page.getByRole('button', { name: 'Skip' }).click();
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

test('a half-played board is still there after closing', async ({ page }) => {
  await page.goto('/play/1');
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'Place one' }).click();
  const before = await page.getByTestId('board').innerText();
  const labels = () => page.locator('[data-testid^="cell-"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const were = await labels();
  await page.reload();
  await expect(page.getByTestId('board')).toBeVisible();
  expect(await labels()).toEqual(were);
  expect(await page.getByTestId('board').innerText()).toBe(before);
});

test('hints alone finish a level, by keyboard', async ({ page }) => {
  await page.goto('/play/1');
  await page.getByRole('button', { name: 'Skip' }).press('Enter');
  const [hint, next] = [page.getByRole('button', { name: 'Hint' }), page.getByRole('button', { name: 'Next level' })];
  const [why, doIt] = [page.getByRole('button', { name: 'Show me why' }), page.getByRole('button', { name: 'Do it' })];
  for (let n = 0; n < 60; n++) {
    await expect(hint.or(next)).toBeVisible();
    if (await next.isVisible()) break;
    await hint.press('Enter');
    await why.press('Enter');
    await doIt.press('Enter');
    await expect(doIt).toBeHidden();
  }
  await expect(next).toBeVisible();
});

test("today's board opens from home, keeps time, and is the same after a reload", async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-09T09:00:00') });
  await page.goto('/');
  await page.getByRole('button', { name: "Today's board" }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('board')).toBeVisible();
  await page.clock.runFor(61_000);
  await expect(page.getByText('1:01')).toBeVisible();
  const first = await cell(page, 0).getAttribute('aria-label');
  await page.reload();
  await expect(cell(page, 0)).toHaveAttribute('aria-label', first!);
});
