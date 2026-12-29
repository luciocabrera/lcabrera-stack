import { expect, test as it } from '@playwright/test';

import { openTableCards } from './table-cards';

for (const width of [1280, 390]) {
  for (const list of ['loans-page', 'loans-box']) {
    it(`loads every page of ${list} as it scrolls at ${String(width)} px`, async ({
      page,
    }) => {
      await openTableCards({ page, width });

      const rows = page.getByTestId(list).locator('tbody [role="row"]');

      await expect(rows).not.toHaveCount(50);
      await expect(async () => {
        await rows.last().scrollIntoViewIfNeeded();
        await expect(rows).toHaveCount(50, { timeout: 500 });
      }).toPass();
      await expect(rows.last()).toContainText('Book 50');
    });
  }
}
