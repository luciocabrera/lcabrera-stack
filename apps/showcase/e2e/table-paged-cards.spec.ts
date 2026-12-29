import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openTableCards } from './table-cards';

const rowsOf = (page: Page, list: string) =>
  page.getByTestId(list).locator('tbody [role="row"]');

for (const width of [1280, 390]) {
  it(`loads the next pages of a list in the page scroll at ${String(width)} px`, async ({
    page,
  }) => {
    await openTableCards({ page, width });

    const rows = rowsOf(page, 'loans-page');

    await expect(rows).toHaveCount(20);

    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).not.toHaveCount(20);

    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(50);
    await expect(rows.last()).toContainText('Book 50');
  });

  it(`loads the next pages of a list that scrolls in a box at ${String(width)} px`, async ({
    page,
  }) => {
    await openTableCards({ page, width });

    const rows = rowsOf(page, 'loans-box');

    await page.getByTestId('loans-box').scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(20);

    await rows.last().scrollIntoViewIfNeeded();
    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).not.toHaveCount(20);

    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(50);
  });
}
