import type { Locator } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from '../grid';
import { mainOf, openEvals, openTab } from './evalsPage';

const VIEWPORTS = [
  { height: 700, width: 390 },
  { height: 900, width: 1440 },
];

const scrollTopOf = (region: Locator) =>
  region.evaluate((element) => element.scrollTop);

for (const viewport of VIEWPORTS) {
  it.describe(`at ${String(viewport.width)}px`, () => {
    it.use({ viewport });

    it('a static table that fills its region scrolls by keyboard under its header', async ({
      page,
    }) => {
      await openEvals(page, '/evals/cost');
      const region = mainOf(page).getByRole('region', {
        exact: true,
        name: 'Per run',
      });

      await expect(async () => {
        await openTab(page, 'Per run');
        await expect(region).toBeVisible({ timeout: 1000 });
      }).toPass();

      const links = region.getByTestId('table-body').getByRole('link');
      const header = region.getByTestId('table-header');

      await region.focus();
      await page.keyboard.press('End');
      await expect(links.last()).toBeInViewport({ ratio: 1 });
      await expect(links.first()).not.toBeInViewport();

      const headerBox = await boxOf(header, 'header');
      const regionBox = await boxOf(region, 'region');
      const scrolled = await scrollTopOf(region);

      expect(scrolled).toBeGreaterThan(headerBox.height);
      expect(headerBox.y).toBeCloseTo(regionBox.y, 0);
      await expect(header).toBeInViewport();

      await links.last().focus();

      for (let index = (await links.count()) - 1; index > 0; index -= 1) {
        await page.keyboard.press('Shift+Tab');
        await expect(links.nth(index - 1)).toBeFocused();
        const linkBox = await boxOf(links.nth(index - 1), 'link');

        expect(linkBox.y).toBeGreaterThanOrEqual(
          headerBox.y + headerBox.height - 1,
        );
      }

      expect(await scrollTopOf(region)).toBeLessThan(scrolled);
    });
  });
}
