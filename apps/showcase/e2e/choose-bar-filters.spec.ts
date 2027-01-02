import { expect, test as it } from '@playwright/test';

import { openTableCards, settingsOf, tableOf } from './table-cards';

it('keeps the filters a reader chose for the bar, picked with the keyboard', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Items to search');
  const labels = table.locator('../..').locator('search label');

  await expect(labels).toHaveText([
    'Item',
    'Status',
    'Counted from',
    'Counted to',
    'Fragile',
  ]);

  await settingsOf(table).click();
  await page.getByRole('tab', { name: 'Filters' }).click();
  await page.getByRole('switch', { name: 'Show Status' }).press('Space');
  const up = page.getByRole('button', { name: 'Move Fragile up' });
  await up.press('Enter');
  await up.press('Enter');

  await expect(up).toBeFocused();
  await expect(up).toHaveAttribute('aria-disabled', 'true');
  await expect(labels.first()).toHaveText('Item');
  await expect(labels).toHaveCount(5);

  await page.getByRole('button', { name: 'Accept' }).click();
  const chosen = ['Item', 'Fragile', 'Counted from', 'Counted to'];
  await expect(labels).toHaveText(chosen);

  await expect
    .poll(async () => JSON.stringify(await page.context().cookies()))
    .toContain('quickFilters');
  await openTableCards({ page });
  await expect(labels).toHaveText(chosen);
});
