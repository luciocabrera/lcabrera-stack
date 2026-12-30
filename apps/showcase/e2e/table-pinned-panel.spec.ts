import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, openTableCards, settingsOf, tableOf } from './table-cards';

const FILLING = 'Loans in a box';

const AS_TALL_AS_ITS_ROWS = 'Visits';

const readBox = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (box === null) throw new Error('Something is not on the page.');

  return box;
};

const panelOf = (page: Page) =>
  page.getByRole('complementary', { exact: true, name: 'Table Settings' });

const pinSettings = async (table: Locator) => {
  await settingsOf(table).click();
  await table.page().getByRole('button', { name: 'Pin drawer' }).click();
  await expect(panelOf(table.page())).toBeVisible();
};

for (const name of [FILLING, AS_TALL_AS_ITS_ROWS])
  it(`stands a pinned panel beside the rows of ${name}, and gives the width back`, async ({
    page,
  }) => {
    await openTableCards({ page });

    const table = tableOf(page, name);
    const before = await readBox(boxOf(table));

    await pinSettings(table);

    await expect(async () => {
      await boxOf(table).scrollIntoViewIfNeeded();

      const pinned = await readBox(boxOf(table));
      const panel = await readBox(panelOf(page));

      expect(pinned.height).toBeGreaterThanOrEqual(before.height);
      expect(pinned.width).toBeGreaterThan(0);
      expect(panel.x).toBeGreaterThanOrEqual(pinned.x + pinned.width);
      expect(panel.y).toBeLessThanOrEqual(pinned.y);
      await expect(table.locator('tbody [role="row"]').first()).toBeInViewport({
        timeout: 1000,
      });
    }).toPass({ timeout: 20_000 });

    await page.getByRole('button', { name: 'Unpin drawer' }).click();
    await expect(panelOf(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await expect
      .poll(async () => {
        const { height, width } = await readBox(boxOf(table));

        return { height, width };
      })
      .toStrictEqual({ height: before.height, width: before.width });
  });

it('puts a pinned panel under the rows of a table that is too narrow for both', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, AS_TALL_AS_ITS_ROWS);

  await pinSettings(table);
  await page.setViewportSize({ height: 900, width: 390 });
  await expect
    .poll(async () => {
      const rows = await readBox(boxOf(table));
      const panel = await readBox(panelOf(page));

      return panel.y >= rows.y + rows.height && rows.width > 300;
    })
    .toBe(true);
});
