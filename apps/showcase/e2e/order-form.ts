import type { Page } from '@playwright/test';

import { expect } from '@playwright/test';

export const EDIT_ORDER_PATH = '/enterprise-orders/edit/1';

export const openOrderForm = async (page: Page, path = EDIT_ORDER_PATH) => {
  await page.goto(path);
  const form = page.getByRole('dialog').first();
  const product = form.getByRole('tab', { name: 'Product' });

  await expect(async () => {
    await product.click();
    await expect(product).toHaveAttribute('aria-selected', 'true', {
      timeout: 1000,
    });
  }).toPass();
  await expect(form.getByLabel('Customer Name *')).toBeAttached();

  return form;
};
