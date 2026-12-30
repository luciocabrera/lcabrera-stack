import type { Locator } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openGrid, scrollContainer } from './grid';
import { waitForHydration } from './hydration';
import { openTableCards } from './table-cards';

const topOf = (box: Locator) =>
  box.evaluate((element) => Math.round(element.scrollTop));

const leaveAndReturn = async (link: Locator) => {
  const page = link.page();

  await link.click();
  await page.waitForURL('**/swatches');
  await page.goBack();
};

for (const width of [1280, 390]) {
  it(`returns a table in its own box to a row of the third page on back at ${String(width)} px`, async ({
    page,
  }) => {
    await openTableCards({ page, width });

    const list = page.getByTestId('loans-box');
    const box = list.getByTestId('table-scroll-container');
    const rows = list.locator('tbody [role="row"]');
    const row = rows.filter({ hasText: 'Book 45' });

    await expect(async () => {
      await rows.last().scrollIntoViewIfNeeded();
      await expect(rows).toHaveCount(50, { timeout: 500 });
    }).toPass();
    await row.scrollIntoViewIfNeeded();

    const top = await topOf(box);

    expect(top).toBeGreaterThan(0);

    await leaveAndReturn(
      page.getByRole('main').locator('a[href="/swatches"]').first(),
    );

    await expect.poll(() => topOf(box)).toBe(top);
    await expect(row).toBeAttached();
  });
}

it('returns a virtual table to its position on back', async ({ page }) => {
  await page.setViewportSize({ height: 320, width: 1280 });
  await openGrid(page, '/skill-scores');
  await waitForHydration(page, '[data-testid="table"]');

  const box = scrollContainer(page);

  await box.evaluate((element) => {
    element.scrollTop = 50;
  });
  await expect.poll(() => topOf(box)).toBe(50);

  await leaveAndReturn(page.locator('a[href="/swatches"]').first());
  await expect.poll(() => topOf(box)).toBe(50);
});
