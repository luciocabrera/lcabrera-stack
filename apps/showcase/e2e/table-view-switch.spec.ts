import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const WIDE = 'Repairs';

const NARROW = 'Repairs in a narrow box';

type OpenArgs = { readonly page: Page; readonly width?: number };

const open = async ({ page, width = 1440 }: OpenArgs) => {
  await page.setViewportSize({ height: 900, width });
  await page.goto('/');
  await waitForHydration(page, '[data-testid="table-cards-sort"] select');
};

const tableOf = (page: Page, name: string) =>
  page.getByRole('table', { exact: true, name });

const boxOf = (table: Locator) => table.locator('..');

const switchOf = (table: Locator) =>
  boxOf(table).locator('..').getByRole('combobox', { name: 'View' });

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
  await open({ page });

  const table = tableOf(page, NARROW);

  await expect(headersOf(table)).toHaveCount(0);
  await switchOf(table).selectOption('table');
  await expect(headersOf(table)).toHaveCount(5);

  const { page: beyondPage, table: beyondBox } = await readOverflow(table);

  expect(beyondPage).toBe(0);
  expect(beyondBox).toBeGreaterThan(0);
});

it('keeps cards in a wide box, and follows the box again when asked to', async ({
  page,
}) => {
  await open({ page });

  const table = tableOf(page, WIDE);

  await expect(headersOf(table)).toHaveCount(6);
  await switchOf(table).selectOption('cards');
  await expect(headersOf(table)).toHaveCount(0);
  await expect(
    table.getByRole('cell', { name: 'Customer Robin de Vries' }),
  ).toBeVisible();
  await expect(boxOf(table).getByLabel('Sort by')).toBeVisible();
  expect(await readOverflow(table)).toStrictEqual({ page: 0, table: 0 });

  await switchOf(table).selectOption('adaptive');
  await expect(headersOf(table)).toHaveCount(6);
  await page.setViewportSize({ height: 900, width: 390 });
  await expect(headersOf(table)).toHaveCount(0);
});

it('draws the text of a table and of cards at the same size in every view', async ({
  page,
}) => {
  await open({ page });

  const table = tableOf(page, WIDE);
  const name = table.getByText('Robin de Vries');
  const sizes: string[] = [];

  for (const view of ['adaptive', 'cards', 'table']) {
    await switchOf(table).selectOption(view);
    sizes.push(
      await name.evaluate((element) => getComputedStyle(element).fontSize),
    );
  }

  expect(new Set(sizes).size).toBe(1);
});

it('keeps a typed note and the focus through every view', async ({ page }) => {
  await open({ page });

  const table = tableOf(page, WIDE);
  const note = table.getByRole('textbox', { name: 'Note for Oak chair' });
  const control = switchOf(table);

  await note.fill('Two screws are missing');
  await control.focus();

  for (const view of ['cards', 'table', 'adaptive']) {
    await control.selectOption(view);
    await expect(note).toHaveValue('Two screws are missing');
    await expect(control).toBeFocused();
  }
});

it('is reached and changed with the keyboard', async ({ page }) => {
  await open({ page });

  const table = tableOf(page, NARROW);
  const control = switchOf(table);

  await tableOf(page, WIDE)
    .getByRole('textbox', { name: 'Note for Sailcloth' })
    .focus();
  await page.keyboard.press('Tab');
  await expect(control).toBeFocused();
  await page.keyboard.type('Table');
  await expect(control).toHaveValue('table');
  await expect(headersOf(table)).toHaveCount(5);
});

for (const width of [320, 390]) {
  it(`fits a window ${width}px wide in every view`, async ({ page }) => {
    await open({ page, width });

    for (const name of [WIDE, NARROW]) {
      const table = tableOf(page, name);
      const control = switchOf(table);

      for (const view of ['table', 'cards', 'adaptive']) {
        await control.selectOption(view);

        const { page: beyondPage } = await readOverflow(table);
        const bounds = await control.boundingBox();

        expect(beyondPage).toBe(0);
        expect(bounds?.x).toBeGreaterThanOrEqual(0);
        expect((bounds?.x ?? width) + (bounds?.width ?? 0)).toBeLessThanOrEqual(
          width,
        );
      }
    }
  });
}

it('has the saved view in the first paint of the next visit, for that table only', async ({
  browser,
  page,
}) => {
  await open({ page });

  const saved = waitForSave(page);

  await switchOf(tableOf(page, WIDE)).selectOption('cards');
  await saved;

  const context = await browser.newContext({
    javaScriptEnabled: false,
    storageState: await page.context().storageState(),
    viewport: { height: 900, width: 1440 },
  });
  const next = await context.newPage();

  await next.goto(page.url());
  await expect(headersOf(tableOf(next, WIDE))).toHaveCount(0);
  await expect(switchOf(tableOf(next, WIDE))).toHaveValue('cards');
  await expect(switchOf(tableOf(next, NARROW))).toHaveValue('adaptive');
  await context.close();
});
