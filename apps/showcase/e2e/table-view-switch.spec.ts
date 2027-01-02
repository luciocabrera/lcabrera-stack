import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  boxOf,
  openTableCards,
  optionOf,
  pick,
  settingsOf,
  tableOf,
} from './table-cards';

const WIDE = 'Repairs';

const NARROW = 'Repairs in a narrow box';

const headersOf = (table: Locator) => table.getByRole('columnheader');

const readOverflow = (table: Locator) =>
  boxOf(table).evaluate((box) => ({
    page:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
    table: box.scrollWidth - box.clientWidth,
  }));

const waitForSave = (page: Page) =>
  page.waitForResponse(
    (response) =>
      response.url().includes('/_action/persist-cookie') &&
      response.status() < 400,
  );

it('keeps a table in a narrow box and scrolls it there, not the page', async ({
  page,
}) => {
  await openTableCards({ page, width: 580 });

  const table = tableOf(page, WIDE);

  await expect(headersOf(table)).toHaveCount(0);
  await pick({ table: table, view: 'Table' });
  await expect(headersOf(table)).toHaveCount(6);

  const { page: beyondPage, table: beyondBox } = await readOverflow(table);

  expect(beyondPage).toBe(0);
  expect(beyondBox).toBeGreaterThan(0);
});

it('keeps cards in a wide box, and follows the box again when asked to', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);

  await expect(headersOf(table)).toHaveCount(6);
  await pick({ table: table, view: 'Cards' });
  await expect(headersOf(table)).toHaveCount(0);
  await expect(
    table.getByRole('cell', { name: 'Customer Robin de Vries' }),
  ).toBeVisible();
  await expect(boxOf(table).getByLabel('Sort by')).toBeVisible();
  expect(await readOverflow(table)).toStrictEqual({ page: 0, table: 0 });

  await pick({ table: table, view: 'Adaptive' });
  await expect(headersOf(table)).toHaveCount(6);
  await page.setViewportSize({ height: 900, width: 390 });
  await expect(headersOf(table)).toHaveCount(0);
});

it('draws the text of a table and of cards at the same size in every view', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const name = table.getByText('Robin de Vries');
  const sizes: string[] = [];

  for (const view of ['Adaptive', 'Cards', 'Table'] as const) {
    await pick({ table, view });
    sizes.push(
      await name.evaluate((element) => getComputedStyle(element).fontSize),
    );
  }

  expect(new Set(sizes).size).toBe(1);
});

it('keeps a typed note through every view, and the menu open', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const note = table.getByRole('textbox', { name: 'Note for Oak chair' });

  await note.fill('Two screws are missing');
  await settingsOf(table).click();

  for (const view of ['Cards', 'Table', 'Adaptive'] as const) {
    const option = optionOf({ table, view });

    await option.click();
    await expect(option).toBeChecked();
    await expect(option).toBeFocused();
    await expect(note).toHaveValue('Two screws are missing');
  }
});

for (const name of [WIDE, NARROW])
  it(`is reached and changed with the keyboard in ${name}`, async ({
    page,
  }) => {
    await openTableCards({ page });

    const table = tableOf(page, name);

    await settingsOf(table).focus();
    await page.keyboard.press('Enter');
    await expect(optionOf({ table, view: 'Adaptive' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(optionOf({ table, view: 'Table' })).toBeChecked();
    await expect(headersOf(table).first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(optionOf({ table, view: 'Cards' })).toBeChecked();
    await expect(headersOf(table)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(optionOf({ table, view: 'Cards' })).toHaveCount(0);
    await expect(settingsOf(table)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(optionOf({ table, view: 'Cards' })).toBeFocused();
  });

it('always shows cards under 480px, also with a saved table, and offers no view', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);

  await pick({ table, view: 'Table' });

  for (const width of [320, 400]) {
    await page.setViewportSize({ height: 900, width });
    await expect(headersOf(table)).toHaveCount(0);
    await expect(settingsOf(table)).toHaveCount(0);
    expect(await readOverflow(table)).toStrictEqual({ page: 0, table: 0 });
  }

  await page.setViewportSize({ height: 900, width: 760 });
  await expect(settingsOf(table)).toBeVisible();
  await expect(headersOf(table).first()).toBeVisible();
});

it('puts the button of a table without a title bar in its header, clear of the last label', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, NARROW);

  await pick({ table, view: 'Table' });

  const button = await settingsOf(table).boundingBox();
  const row = await table.getByRole('row').first().boundingBox();
  const price = headersOf(table).last().getByText('Price', { exact: true });
  const label = await price.boundingBox();

  if (button === null || row === null || label === null)
    throw new Error('Something is not on the page.');

  expect(button.y).toBeGreaterThanOrEqual(row.y);
  expect(button.y + button.height).toBeLessThanOrEqual(row.y + row.height);
  expect(label.x + label.width).toBeLessThanOrEqual(button.x);
  expect(
    await price.evaluate(
      ({ clientWidth, scrollWidth }) => scrollWidth - clientWidth,
    ),
  ).toBe(0);
});

it('closes the menu with a second press on its button', async ({ page }) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const adaptive = optionOf({ table, view: 'Adaptive' });

  for (const count of [1, 0, 1, 0]) {
    await settingsOf(table).click();
    await expect(adaptive).toHaveCount(count);
  }
});

it('keeps the menu under its button while the page scrolls', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const option = optionOf({ table, view: 'Adaptive' });
  const readTops = async () => {
    const button = await settingsOf(table).boundingBox();
    const first = await option.boundingBox();

    if (button === null || first === null) throw new Error('No open menu.');

    return { button: button.y, gap: Math.round(first.y - button.y) };
  };

  await settingsOf(table).click();
  await expect(option).toBeFocused();

  const before = await readTops();

  await page.mouse.move(700, 20);
  await page.mouse.wheel(0, 60);
  await expect
    .poll(readTops)
    .toStrictEqual({ button: before.button - 60, gap: before.gap });
});

it('changes the sort signs with a press anywhere on their line', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const signs = page.getByRole('checkbox', {
    name: 'Sort signs in the headers',
  });
  const line = page.locator('label').filter({ has: signs });

  await settingsOf(table).click();
  await line.getByText('Sort signs in the headers').click();
  await expect(signs).not.toBeChecked();

  const box = await line.boundingBox();

  if (box === null) throw new Error('The line is not on the page.');

  await page.mouse.click(box.x + box.width - 4, box.y + box.height / 2);
  await expect(signs).toBeChecked();
  expect(box.height).toBeGreaterThanOrEqual(44);
});

it('closes the menu when its button leaves the window', async ({ page }) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const option = optionOf({ table, view: 'Adaptive' });

  await settingsOf(table).click();
  await expect(option).toBeFocused();
  await page.mouse.move(700, 20);
  await page.mouse.wheel(0, 700);
  await expect(option).toHaveCount(0);
});

it('closes the menu when the focus leaves it', async ({ page }) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const signs = page.getByRole('checkbox', {
    name: 'Sort signs in the headers',
  });

  await settingsOf(table).click();
  await expect(optionOf({ table, view: 'Adaptive' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(signs).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('button', { name: 'All settings' }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(signs).toHaveCount(0);
  await expect(page.locator(':focus')).toHaveCount(1);
});

it('hides the sort signs on request, and says why it cannot in cards', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const signs = page.getByRole('checkbox', {
    name: 'Sort signs in the headers',
  });
  const readSigns = () => headersOf(table).first().locator('svg').count();
  const before = await readSigns();

  await settingsOf(table).click();
  await signs.click();
  await expect(signs).not.toBeChecked();
  expect(await readSigns()).toBeLessThan(before);

  await optionOf({ table, view: 'Cards' }).click();
  await expect(signs).toBeDisabled();
  await expect(page.getByText('Cards have no headers')).toBeVisible();
});

it('has the saved view in the first paint of the next visit, for that table only', async ({
  browser,
  page,
}) => {
  await openTableCards({ page });

  const saved = waitForSave(page);

  await pick({ table: tableOf(page, WIDE), view: 'Cards' });
  await saved;

  const context = await browser.newContext({
    javaScriptEnabled: false,
    storageState: await page.context().storageState(),
    viewport: { height: 900, width: 1440 },
  });
  const next = await context.newPage();

  await next.goto(page.url());
  await expect(headersOf(tableOf(next, WIDE))).toHaveCount(0);
  await context.close();
});

it('opens the settings at once without quick actions, and picks the view there', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, WIDE);
  const all = page.getByRole('button', { name: 'All settings' });
  const show = page.getByRole('checkbox', {
    name: 'Show quick actions in the gear',
  });
  const accept = page.getByRole('button', { exact: true, name: 'Accept' });

  await settingsOf(table).click();
  await all.click();
  await show.click();
  await expect(show).not.toBeChecked();
  await accept.click();
  await expect(show).toHaveCount(0);

  await settingsOf(table).click();
  await expect(all).toHaveCount(0);
  await optionOf({ table, view: 'Cards' }).click();
  await expect(headersOf(table)).toHaveCount(6);
  await accept.click();
  await expect(headersOf(table)).toHaveCount(0);
  await expect(settingsOf(table)).toBeFocused();
});

it('shows how the rows are sorted once cards become a table, and not above cards', async ({
  page,
}) => {
  await openTableCards({ page, width: 580 });

  const table = tableOf(page, WIDE);
  const chip = boxOf(table)
    .locator('..')
    .getByRole('button', { name: /^Sorted by Customer/u });

  await pick({ table, view: 'Table' });
  await headersOf(table)
    .filter({ hasText: 'Customer' })
    .getByRole('button')
    .first()
    .click();
  await expect(chip).toBeVisible();

  await pick({ table, view: 'Cards' });
  await expect(chip).toBeHidden();

  await pick({ table, view: 'Table' });
  await expect(chip).toBeVisible();
});
