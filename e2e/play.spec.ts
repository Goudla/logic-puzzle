import { type Page, expect, test } from '@playwright/test';
import { dailyBoard, levelBoard } from '../src/content/boards';
import { lesson } from '../src/content/lesson';

const cell = (page: Page, i: number) => page.getByTestId(`cell-${i}`);
const place = async (page: Page, i: number) => { const b = (await cell(page, i).boundingBox())!; const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]; await page.mouse.dblclick(x, y); };
const state = (page: Page, i: number, what: string) => expect(cell(page, i)).toHaveAttribute('aria-label', new RegExp(`${what}$`));

async function finish(page: Page, level: number) {
  const board = levelBoard(level, 8);
  for (const c of board.solution) if (!board.givens.includes(c)) await place(page, c);
}

const steps = lesson.flatMap((part) => part.steps.map((step) => ({ step, board: part.board })));
/** Does the lesson by hand, up to a step or to the end. */
async function learn(page: Page, until = steps.length) {
  for (const [n, { step, board }] of steps.slice(0, until).entries()) {
    await expect(page.getByLabel(`Step ${n + 1} of ${steps.length}`)).toBeVisible();
    if (step.kind === 'place') await place(page, step.cell);
    else if (step.kind === 'cross') for (const c of step.cells) await cell(page, c).click();
    else for (const c of board.solution) if (/empty$/.test((await cell(page, c).getAttribute('aria-label'))!)) await place(page, c);
    // A tap on what is said goes on at once.
    await page.waitForTimeout(450);
    if (n < steps.length - 1) await page.mouse.click(230, 130);
  }
  if (until < steps.length) await expect(page.getByLabel(`Step ${until + 1} of ${steps.length}`)).toBeVisible();
}

/** Starts as a player who is on this level and has met every helper. */
const at = (page: Page, level: number, days = {}) => page.addInitScript(([n, days]) => {
  if (!localStorage.getItem('progress.v1')) localStorage.setItem('progress.v1', JSON.stringify({ level: n, score: 0, streak: 0, bestStreak: 0, days, seenRules: true, met: ['hint', 'ruleOut', 'placeOne'], settings: { sound: true, vibration: true, patterns: true, noteAround: false, lessMovement: false } }));
}, [level, days] as const);

test('a new player finishes two levels and comes back to the third', async ({ page }) => {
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
  await at(page, 1);
  await page.goto('/play/1');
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
  await at(page, 12);
  await page.goto('/play/12');
  const board = levelBoard(12, 8);
  const marks = page.getByTestId('marks');
  await expect(marks).toHaveCSS('opacity', '1');
  await place(page, board.regions.map((_, i) => i).find((i) => !board.solution.includes(i))!);
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '2 of 3 lives left');
  await expect(marks).toHaveCSS('opacity', '0');
  await page.getByText('Tap Undo', { exact: true }).click();
  await expect(page.getByTestId('lives')).toHaveAttribute('aria-label', '3 of 3 lives left');
  await expect(marks).toHaveCSS('opacity', '1');
  await finish(page, 12);
  await expect(page.getByText('You did it all without help.')).toBeVisible();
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
    await expect(async () => { await doIt.press('Enter', { timeout: 200 }); await expect(doIt).toBeHidden({ timeout: 100 }); }).toPass();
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
  await expect(page.getByText('1:01')).toBeVisible();
  const first = await cell(page, 0).getAttribute('aria-label');
  await page.reload();
  await expect(cell(page, 0)).toHaveAttribute('aria-label', first!);
});

test('a tap on the board puts a hint away and changes nothing', async ({ page }) => {
  await at(page, 12);
  await page.goto('/play/12');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden();
  await cell(page, 0).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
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
  await page.clock.runFor(61_000);
  const board = dailyBoard('2027-03-09')!;
  for (const c of board.solution) if (!board.givens.includes(c)) await place(page, c);
  await page.clock.runFor(4000);
  await expect(page.getByText('your time')).toBeVisible();
  await expect(page.getByLabel(/^Your times\. .* 2:23, .* 1:35, Today 1:01$/)).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('4 of 31 days done')).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).last().click();
  await expect(page.getByRole('button', { name: /^Daily/ })).toContainText('1:01');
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

test('a contest counts what is left of your lives, and says what another go costs before it does', async ({ page }) => {
  await at(page, 16);
  await page.goto('/');
  await page.getByRole('button', { name: /^Contest/ }).click();
  await page.getByRole('button', { name: 'Start my 24 hours' }).click();
  await expect(page.getByRole('heading', { name: 'Level 16' })).toBeVisible();
  await finish(page, 16);
  await expect(page.getByLabel(/times 1: 3 contest points\. 3 so far$/)).toBeVisible();
  await page.getByRole('button', { name: 'Next level' }).click();
  await expect(page.getByRole('heading', { name: 'Level 17' })).toBeVisible();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByText(/worth ×1, not ×2/)).toBeVisible();
  await page.getByRole('button', { name: 'Keep playing' }).click();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: /^Contest (24 h|23 h \d+ min) left$/ })).toBeVisible();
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
  await expect(page.getByLabel(/times 2: 6 contest points/)).toBeVisible();
  await expect(page.getByText('New on your map!', { exact: true })).toBeVisible();
  const button = (await page.getByRole('button', { name: 'Next level' }).boundingBox())!;
  expect(button.y + button.height).toBeLessThanOrEqual(600);
});
