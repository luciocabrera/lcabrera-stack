import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const cellOf = (page: Page, name: string) =>
  page.getByRole('gridcell', { name });

const openParts = async (page: Page) => {
  await page.goto('/spare-parts');
  await waitForHydration(page, 'table tbody');
};

const tabIntoRows = async (page: Page) => {
  await openParts(page);
  await page.getByRole('button', { name: 'Table settings' }).focus();
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('gridcell').first()).toBeFocused({
      timeout: 500,
    });
  }).toPass();
};

it('Tab enters the rows once and leaves them with the next press, also after a scroll', async ({
  page,
}) => {
  await tabIntoRows(page);
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'After the parts' }),
  ).toBeFocused();

  await page.getByTestId('table-scroll-container').evaluate((element) => {
    element.scrollTop = 3000;
  });
  await expect(page.getByRole('link', { name: 'Part 80' })).toBeAttached();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('gridcell').first()).toBeFocused();
});

it('Enter opens the only link of a cell', async ({ page }) => {
  await tabIntoRows(page);
  await page.keyboard.press('ArrowRight');
  await expect(cellOf(page, 'Part 1').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/swatches\?part=1$/u);
});

it('a cell with several controls is entered, walked and left with the keyboard', async ({
  page,
}) => {
  await tabIntoRows(page);
  await page.keyboard.press('End');
  const count = page.getByLabel('Count of Part 1', { exact: true });
  const save = page.getByRole('button', { exact: true, name: 'Save Part 1' });
  const cell = page.locator('td', { has: count });

  await page.keyboard.press('Enter');
  await expect(count).toBeFocused();
  await page.keyboard.type('12');
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(cell).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(
    page.locator('td', {
      has: page.getByLabel('Count of Part 2', { exact: true }),
    }),
  ).toBeFocused();

  await page.keyboard.press('F2');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'After the parts' }),
  ).toBeFocused();
});

it('a click in a field of a cell keeps the focus there', async ({ page }) => {
  await openParts(page);
  const count = page.getByLabel('Count of Part 3', { exact: true });

  await count.click();
  await page.keyboard.press('End');
  await page.keyboard.type('9');
  await expect(count).toBeFocused();
  await expect(count).toHaveValue('149');
});

it('a cell says that it holds a link', async ({ page }) => {
  await openParts(page);

  await expect(cellOf(page, 'Part 1').first()).toMatchAriaSnapshot(`
    - gridcell "Part 1":
      - link "Part 1"
  `);
});
