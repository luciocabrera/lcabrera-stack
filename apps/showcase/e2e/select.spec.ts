import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openGrid, openSettings, selectTab, visiblePanel } from './grid';

const searchBox = (page: Page) => page.locator('[role="combobox"]:focus');

const expectActiveOption = async (page: Page, name: string) => {
  await expect(async () => {
    const id = await searchBox(page).getAttribute('aria-activedescendant');
    const option = page.locator(`[role="option"][id="${id ?? ''}"]`);
    await expect(option).toHaveAccessibleName(name, { timeout: 1000 });
    await expect(option).toBeInViewport({ ratio: 0.9, timeout: 1000 });
  }).toPass({ timeout: 15_000 });
};

const openOrderForm = async (page: Page) => {
  await page.goto('/enterprise-orders/new');
  const dialog = page.getByRole('dialog');
  const status = dialog.getByRole('button', { name: 'Status *' });
  await expect(status).toBeVisible();

  await expect(async () => {
    await dialog.locator('label', { hasText: 'Status *' }).first().click();
    await expect(status).toBeFocused({ timeout: 1000 });
  }).toPass();

  return { dialog, status };
};

const tabStrip = (page: Page): Locator =>
  page.getByRole('dialog').getByRole('tablist').first().locator('..');

it('fills a form select from the keyboard, keeping the dialog open', async ({
  page,
}) => {
  const { dialog, status } = await openOrderForm(page);
  await expect(status).toHaveAttribute('aria-expanded', 'false');

  await page.keyboard.press('ArrowDown');
  await expect(searchBox(page)).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await expectActiveOption(page, 'Pending');
  await page.keyboard.press('End');
  await expectActiveOption(page, 'Cancelled');
  await page.keyboard.press('Home');
  await expectActiveOption(page, 'Pending');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await expectActiveOption(page, 'Processing');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(status).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.type('deliv');
  await expectActiveOption(page, 'Delivered');
  await page.keyboard.press('Enter');
  await expect(status).toBeFocused();
  await expect(status).toHaveText('Delivered');

  await page.keyboard.press('Enter');
  await expectActiveOption(page, 'Delivered');
  await expect(
    page.getByRole('option', { name: 'Delivered', selected: true }),
  ).toHaveCount(1);
  await expect(searchBox(page)).toHaveValue('');
  await expect(page.getByRole('option', { name: 'Pending' })).toBeVisible();

  await page.keyboard.type('deliv');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('button', { name: 'Clear search' }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(dialog).toBeVisible();
});

it('announces an error with its field', async ({ page }) => {
  const { dialog, status } = await openOrderForm(page);
  await dialog.locator('button[type="submit"]').click();

  await expect(status).toHaveAttribute('aria-invalid', 'true');
  await expect(status).toHaveAccessibleDescription(/Status is required\./);
  await expect(dialog.getByLabel('Order Date *')).toHaveAccessibleDescription(
    'Order Date is required.',
  );
  await expect(
    dialog.getByRole('radiogroup', { name: 'Priority *' }),
  ).toHaveAccessibleDescription('Priority is required.');
});

it('walks a long virtualized list and picks several options', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search cities...' });

  await expect(async () => {
    await trigger.press('ArrowDown');
    await expect(searchBox(page)).toHaveCount(1, { timeout: 1000 });
  }).toPass();

  await expect(
    page.getByRole('option', { exact: true, name: 'City_00001' }),
  ).toBeVisible();

  await page.keyboard.press('End');
  await expectActiveOption(page, 'City_00050');
  await page.keyboard.press('Home');
  await expectActiveOption(page, 'Select All');

  for (const name of ['City_00001', 'City_00002']) {
    await page.keyboard.press('ArrowDown');
    await expectActiveOption(page, name);
    await expect(
      page.getByRole('option', { disabled: false, exact: true, name }),
    ).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('option', { exact: true, name, selected: true }),
    ).toBeVisible();
  }

  await page.keyboard.press('Escape');
  await expect(page.locator('[aria-haspopup="listbox"]:focus')).toHaveCount(1);
  await expect(page.getByText('City_00001, City_00002')).toBeVisible();
});

it('keeps the dropdown open while only the tab strip scrolls', async ({
  page,
}) => {
  await openGrid(page);
  await openSettings(page);
  await selectTab(page, 'Grouping');
  const trigger = visiblePanel(page)
    .getByRole('button', { name: 'Select a column...' })
    .first();
  await trigger.click();
  await expect(searchBox(page)).toHaveCount(1);

  const scrolled = await tabStrip(page).evaluate(
    async (strip) =>
      await new Promise<boolean>((resolve) => {
        const target = strip.scrollLeft === 0 ? strip.scrollWidth : 0;
        strip.addEventListener(
          'scroll',
          () => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                resolve(true);
              });
            });
          },
          { once: true },
        );
        strip.scrollTo({ behavior: 'instant', left: target });
      }),
  );

  expect(scrolled).toBe(true);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(searchBox(page)).toHaveCount(1);
});
