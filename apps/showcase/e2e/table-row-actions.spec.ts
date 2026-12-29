/**
 * What only a browser can say about declared row actions: where the menu and a single button sit, how high they are on a card, and where the focus goes.
 */
import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openTableCards, tableOf } from './table-cards';

const WIDE = 'Repairs with actions';

const NARROW = 'Repairs with actions in a narrow box';

const rectOf = (locator: Locator) =>
  locator.evaluate((element) => {
    const { bottom, height, left, right, top, width } =
      element.getBoundingClientRect();

    return { bottom, height, left, right, top, width };
  });

const triggerOf = (page: Page, table: string) =>
  tableOf(page, table).getByRole('button', { name: 'Row actions: Oak chair' });

it.beforeEach(async ({ page }) => {
  await openTableCards({ page });
});

it('shows a single action with its whole label at the right edge', async ({
  page,
}) => {
  const table = tableOf(page, WIDE);
  const link = table.getByRole('link', { name: 'View details: Garden gate' });
  const label = link.getByText('View details');

  await expect(label).toBeVisible();
  expect(
    await label.evaluate(
      ({ clientWidth, scrollWidth }) => scrollWidth - clientWidth,
    ),
  ).toBeLessThanOrEqual(0);

  const cell = await rectOf(link.locator('xpath=ancestor::td'));
  const row = await rectOf(link.locator('xpath=ancestor::tr'));

  expect(Math.abs(cell.right - row.right)).toBeLessThanOrEqual(1);
});

it('puts the menu in the title row of a card and a single button under its fields', async ({
  page,
}) => {
  const table = tableOf(page, NARROW);
  const trigger = await rectOf(triggerOf(page, NARROW));
  const title = await rectOf(
    table.locator('td[data-column-key="item"]').first(),
  );
  const single = table.getByRole('link', { name: 'View details: Garden gate' });
  const button = await rectOf(single);
  const price = await rectOf(
    single.locator('xpath=ancestor::tr').locator('td[data-column-key="price"]'),
  );

  expect(trigger.left).toBeGreaterThanOrEqual(title.right - 1);
  expect(trigger.top).toBeLessThan(title.bottom);
  expect(button.top).toBeGreaterThanOrEqual(price.bottom - 1);
  expect(
    Math.min(trigger.height, trigger.width, button.height),
  ).toBeGreaterThanOrEqual(44);
  await expect(table.getByText('No price agreed yet')).toBeVisible();
});

it('works by keyboard and gives the focus back to its button', async ({
  page,
}) => {
  const trigger = triggerOf(page, WIDE);

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('link', { exact: true, name: 'View details' }),
  ).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(
    page.getByRole('button', { exact: true, name: 'Remove' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('link', { exact: true, name: 'View details' }),
  ).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Oak chair is paid')).toBeVisible();
  await expect(trigger).toBeFocused();
});

it('gives the focus back after a click too', async ({ page }) => {
  const trigger = triggerOf(page, NARROW);

  await trigger.click();
  await page.getByRole('button', { exact: true, name: 'Remove' }).click();

  await expect(page.getByText('Oak chair is removed')).toBeVisible();
  await expect(trigger).toBeFocused();
});
