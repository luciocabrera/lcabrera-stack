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
import { addColumn } from './settings';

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
