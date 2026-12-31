import type { Locator, Page } from '@playwright/test';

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

  return form;
};

const REQUIRED_VALUES: Readonly<Record<string, string>> = {
  billing_postal_code: '95014',
  customer_email: 'ada@example.com',
  customer_phone: '+1 555 123 4567',
  shipping_postal_code: '95014',
};

const toRequiredValue = async (input: Locator) => {
  if ((await input.getAttribute('type')) === 'date') return '2024-02-01';

  const name = await input.getAttribute('name');

  return name === null ? '5' : (REQUIRED_VALUES[name] ?? 'Ada');
};

const fillInputs = async (panel: Locator) => {
  const inputs = await panel
    .locator('input[required]:not([type="radio"]):visible')
    .all();

  for (const input of inputs) {
    await input.fill(await toRequiredValue(input));
  }
};

const pickFirstOptions = async (panel: Locator) => {
  const page = panel.page();
  const selects = await panel
    .locator('[aria-haspopup="listbox"]:visible')
    .all();

  for (const select of selects) {
    await select.click();
    await page.getByRole('option').filter({ visible: true }).first().click();
    await expect(page.getByRole('listbox')).toHaveCount(0);
  }
};

const checkFirstRadios = async (panel: Locator) => {
  const groups = await panel.getByRole('radiogroup').all();

  for (const group of groups) {
    await group.getByRole('radio').first().check({ force: true });
  }
};

export const fillRequiredFields = async (page: Page) => {
  const form = page.getByRole('dialog');
  const panel = form.locator('[role="tabpanel"]:visible');

  await expect(form.getByRole('tab').first()).toBeVisible();

  const tabs = await form.getByRole('tab').all();

  for (const tab of tabs) {
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await fillInputs(panel);
    await pickFirstOptions(panel);
    await checkFirstRadios(panel);
  }
};
