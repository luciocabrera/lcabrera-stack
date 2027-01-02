import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  acceptSettings,
  bodyCells,
  clickMenuAction,
  columnHeader,
  openColumnMenu,
  openGrid,
  openSettings,
  reloadGrid,
  selectTab,
} from './grid';
import { waitForHydration } from './hydration';
import { addColumn, clickToolbar } from './settings';
import { boxOf, openTableCards, tableOf } from './table-cards';

const BY_OVERALL = ['epic', 'code-smell-checker', 'linter-checker'];

const BY_CLARITY = [
  'unslop',
  'typescript-api-engineering',
  'code-smell-checker',
];

const BY_CLARITY_THEN_OVERALL = [
  'unslop',
  'typescript-api-engineering',
  'codebase-explorer',
];

const openScores = async (page: Page) => {
  await openGrid(page, '/skill-scores');
  await waitForHydration(page, 'table tbody');
};

const pressHeader = async (page: Page, label: string) => {
  await columnHeader(page, label)
    .getByRole('button', { exact: true, name: label })
    .click();
};

const readSorting = (page: Page) =>
  new URL(page.url()).searchParams.get('sorting') ?? undefined;

const expectOrder = async (
  page: Page,
  {
    rows,
    sorting,
  }: { readonly rows: readonly string[]; readonly sorting?: string },
) => {
  await expect.poll(() => readSorting(page)).toBe(sorting);
  await expect
    .poll(async () => {
      const names = await bodyCells(page, 'skill').allTextContents();

      return names.slice(0, rows.length);
    })
    .toEqual(rows);
};

it('a pressed header replaces the starting order, and the next one adds to it', async ({
  page,
}) => {
  await openScores(page);
  await expectOrder(page, { rows: BY_OVERALL });

  await pressHeader(page, 'Clarity');
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });
  await expect(columnHeader(page, 'Overall')).toHaveAttribute(
    'aria-sort',
    'none',
  );

  await pressHeader(page, 'Overall');
  const both = {
    rows: BY_CLARITY_THEN_OVERALL,
    sorting: '{"clarity":"asc","overall":"asc"}',
  };

  await expectOrder(page, both);

  await reloadGrid(page);
  await waitForHydration(page, 'table tbody');
  await expectOrder(page, both);

  await page.goBack();
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });
  await page.goBack();
  await expectOrder(page, { rows: BY_OVERALL });

  await pressHeader(page, 'Clarity');
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });
});

it('the column menu replaces the starting order too', async ({ page }) => {
  await openScores(page);
  await openColumnMenu(page, 'Clarity');
  await clickMenuAction(page, 'Ascending');
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });
});

it('the table settings keep the starting order in front of an added column', async ({
  page,
}) => {
  await openScores(page);
  await openSettings(page);
  await selectTab(page, 'Sorting');
  await acceptSettings(page);
  await expectOrder(page, { rows: BY_OVERALL });

  await openSettings(page);
  await selectTab(page, 'Sorting');
  await addColumn(page, 'Clarity');
  await acceptSettings(page);
  await expect
    .poll(() => readSorting(page))
    .toBe('{"overall":"desc","clarity":"asc"}');
});

it('the sort chip goes back to the starting order, also from no sort', async ({
  page,
}) => {
  await openScores(page);
  const line = page.getByTestId('table-active-filters');
  await expect(line.locator('[data-chip]')).toHaveCount(0);

  await pressHeader(page, 'Clarity');
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });
  const readTop = () =>
    page
      .locator('table tbody')
      .evaluate((body) => body.getBoundingClientRect().top);
  const top = await readTop();
  await line
    .getByRole('button', {
      name: 'Sorted by Clarity. Back to the starting order: Overall',
    })
    .click();
  await expectOrder(page, { rows: BY_OVERALL });
  await expect(line.locator('[data-chip]')).toHaveCount(0);
  expect(await readTop()).toBe(top);
  await expect(page.locator('button[data-table-settings]')).toBeFocused();

  await openColumnMenu(page, 'Overall');
  await clickMenuAction(page, 'Clear Sorting');
  await expect.poll(() => readSorting(page)).toBe('{}');
  await line.getByRole('button', { name: /^Not sorted\. / }).click();
  await expectOrder(page, { rows: BY_OVERALL });
});

it('Reset Sorting goes back to the starting order once accepted', async ({
  page,
}) => {
  await openScores(page);
  await pressHeader(page, 'Clarity');
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });

  await openSettings(page);
  await selectTab(page, 'Sorting');
  await clickToolbar(page, 'Reset Sorting');
  await expect(
    page.getByRole('button', { name: 'Sort Overall descending' }),
  ).toBeVisible();
  await expectOrder(page, { rows: BY_CLARITY, sorting: '{"clarity":"asc"}' });

  await acceptSettings(page);
  await expectOrder(page, { rows: BY_OVERALL });
});

it('the direction a column already has keeps the sort', async ({ page }) => {
  await openScores(page);
  await openColumnMenu(page, 'Overall');
  await clickMenuAction(page, 'Descending');
  await expectOrder(page, { rows: BY_OVERALL });
  await expect(columnHeader(page, 'Overall')).toHaveAttribute(
    'aria-sort',
    'descending',
  );
});

it('the button beside Sort by brings the starting order of the cards back', async ({
  page,
}) => {
  await openTableCards({ page, width: 390 });
  const table = tableOf(page, 'Repairs');
  const own = boxOf(table).locator('..');
  const list = own.getByRole('combobox', { name: 'Sort by' });
  const back = own.getByRole('button', {
    name: 'Back to the starting order: Promised on',
  });
  const firstCard = table.locator('tbody tr').first();

  await expect(list).toHaveValue('promisedOn');
  await expect(back).toBeHidden();
  await list.selectOption({ label: 'Customer' });
  await expect(firstCard).toContainText('Sailcloth');

  await back.click();
  await expect(firstCard).toContainText('Oak chair');
  await expect(list).toBeFocused();
  await expect(back).toBeHidden();

  await own.getByRole('button', { name: 'Add another sort' }).click();
  const second = own.getByRole('combobox', { name: 'Then by' });
  await expect(second).toBeFocused();
  await expect(back).toBeVisible();
  await expect(
    own.getByRole('button', { name: /^Remove the sort/u }),
  ).toHaveCount(1);

  await back.click();
  await expect(second).toHaveCount(0);
  await expect(list).toHaveValue('promisedOn');
  await expect(list).toBeFocused();
  await expect(back).toBeHidden();
});
