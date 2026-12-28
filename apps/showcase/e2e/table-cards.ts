import type { Locator, Page } from '@playwright/test';

import { waitForHydration } from './hydration';

type OpenArgs = { readonly page: Page; readonly width?: number };

export const openTableCards = async ({ page, width = 1440 }: OpenArgs) => {
  await page.setViewportSize({ height: 900, width });
  await page.goto('/');
  await waitForHydration(page, '[data-testid="table-cards-sort"] select');
};

export const tableOf = (page: Page, name: string) =>
  page.getByRole('table', { exact: true, name });

export const boxOf = (table: Locator) => table.locator('..');
