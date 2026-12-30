import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const topOf = (area: Locator) =>
  area.evaluate((element) => Math.round(element.scrollTop));

const openWithEveryPage = async (page: Page) => {
  await page.goto('/loans');
  await waitForHydration(page, 'main');

  const rows = page.locator('tbody [role="row"]');

  await expect(async () => {
    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(50, { timeout: 500 });
  }).toPass();
};

for (const width of [1280, 390]) {
  it(`returns to a row of the third page on back at ${String(width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 500, width });
    await openWithEveryPage(page);

    const area = page.getByRole('main').locator('..');
    const link = page.getByRole('link', { exact: true, name: 'Book 45' });

    await link.scrollIntoViewIfNeeded();

    const top = await topOf(area);

    await link.click();
    await page.waitForURL('**/swatches');
    await page.goBack();

    await expect.poll(() => topOf(area)).toBe(top);
    await expect(link).toBeInViewport();
  });
}
