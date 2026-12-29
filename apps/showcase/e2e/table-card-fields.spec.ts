/**
 * What only a browser can say about the fields an app gives the cards: what is in view, in which order it stands, and where the Tab key goes.
 */
import type { Locator } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, openTableCards, tableOf } from './table-cards';

const FIELDS = ['Work', 'Day', 'Time', 'Call', 'Price to pay', 'Notes'];

const viewOf = (table: Locator) =>
  boxOf(table).locator('..').getByRole('combobox', { name: 'View' });

const rowOf = (table: Locator) => table.locator('tbody [role="row"]').first();

const readLabels = (row: Locator) =>
  row.getByTestId('table-card-label').evaluateAll((labels) =>
    labels
      .filter((label) => label.checkVisibility())
      .toSorted(
        (one, other) =>
          one.getBoundingClientRect().top - other.getBoundingClientRect().top,
      )
      .map(({ textContent }) => textContent),
  );

it('has the fields of the app in the cards and its columns in the table', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, 'Visits');
  const time = rowOf(table).getByText('9:00 to 9:45');

  await expect(table.getByRole('columnheader')).toHaveCount(11);
  await expect(time).toBeHidden();

  await viewOf(table).selectOption('cards');
  await expect(time).toBeVisible();
  expect(await readLabels(rowOf(table))).toStrictEqual(FIELDS);
  await expect(
    rowOf(table).getByRole('cell', { name: 'Time 9:00 to 9:45' }),
  ).toBeVisible();

  await viewOf(table).selectOption('table');
  await expect(time).toBeHidden();
});

it('reaches a link of a card field with the Tab key, and then the actions', async ({
  page,
}) => {
  await openTableCards({ page, width: 390 });

  const row = rowOf(tableOf(page, 'Visits'));

  const call = row.getByRole('link', { name: 'Call Robin de Vries, 555-0101' });

  const box = await call.boundingBox();

  expect(box?.height).toBeGreaterThanOrEqual(44);
  await call.focus();
  await page.keyboard.press('Tab');
  await expect(
    row.getByRole('link', { name: 'Open: Robin de Vries' }),
  ).toBeFocused();
});

it('still sorts by a column the cards leave out', async ({ page }) => {
  await openTableCards({ page, width: 390 });

  const table = tableOf(page, 'Visits');

  await boxOf(table).getByLabel('Sort by').selectOption({ label: 'Start' });
  await boxOf(table)
    .getByRole('button', { name: /ascending|descending/iu })
    .click();
  await expect(rowOf(table)).toContainText('12:00 to 12:45');
});

for (const width of [320, 390, 1440])
  it(`has them in a paged list at ${String(width)} px, and nothing sticks out`, async ({
    page,
  }) => {
    await openTableCards({ page, width });

    const table = tableOf(page, 'All visits');

    await table.scrollIntoViewIfNeeded();
    expect(await readLabels(rowOf(table))).toStrictEqual(FIELDS);
    expect(
      await boxOf(table).evaluate((box) => box.scrollWidth - box.clientWidth),
    ).toBe(0);

    const rows = table.locator('tbody [role="row"]');

    await expect(async () => {
      await rows.last().scrollIntoViewIfNeeded();
      await expect(rows).toHaveCount(32, { timeout: 500 });
    }).toPass();
    expect(await readLabels(rows.nth(2))).toStrictEqual([
      'Work',
      'Day',
      'Time',
      'Price to pay',
    ]);
  });

it('has the values of a card in the page in the order it shows them', async ({
  page,
}) => {
  await openTableCards({ page, width: 390 });

  const row = rowOf(tableOf(page, 'Visits'));
  const read = await row.getByRole('cell').evaluateAll((cells) =>
    cells
      .filter((cell) => cell.checkVisibility())
      .map((cell) => {
        const { left, top } = cell.getBoundingClientRect();

        return { left, top };
      }),
  );

  expect(read).toStrictEqual(
    read.toSorted((one, other) => one.top - other.top || one.left - other.left),
  );
});
