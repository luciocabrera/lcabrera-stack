import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

const EDIT_PATH = '/enterprise-orders/edit/1';

const openSpanishForm = async (page: Page, baseURL: string | undefined) => {
  await page.context().addCookies([
    {
      name: 'react-router-language',
      url: new URL(EDIT_PATH, baseURL).href,
      value: 'es',
    },
  ]);
  await page.goto(EDIT_PATH);
  const dialog = page.getByRole('dialog');
  const product = dialog.getByRole('tab', { name: 'Product' });

  await expect(async () => {
    await product.click();
    await expect(product).toHaveAttribute('aria-selected', 'true', {
      timeout: 1000,
    });
  }).toPass();

  return dialog;
};

const fillDates = async (dialog: Locator) => {
  await dialog.getByRole('tab', { name: 'Order' }).click();
  await dialog.getByLabel('Order Date *').fill('2026-01-15');
  await dialog.getByRole('tab', { name: 'Customer' }).click();
  await dialog.getByLabel('Customer Since *').fill('2020-01-15');
};

const typeShippingCost = async (dialog: Locator, text: string) => {
  await dialog.getByRole('tab', { name: 'Pricing' }).click();
  const shipping = dialog.getByLabel('Shipping Cost *');

  await shipping.clear();
  await shipping.pressSequentially(text);

  return shipping;
};

it.describe('a currency field in Spanish', () => {
  it('posts 45,5 typed with the keyboard as 45.5', async ({
    baseURL,
    page,
  }) => {
    await page.route(
      (url) => url.pathname.startsWith(EDIT_PATH),
      (route) =>
        route.request().method() === 'POST' ? route.abort() : route.fallback(),
    );
    const dialog = await openSpanishForm(page, baseURL);

    await fillDates(dialog);
    const shipping = await typeShippingCost(dialog, '45,5');
    const posted = page.waitForRequest(
      (request) => request.method() === 'POST',
    );

    await dialog.locator('button[type="submit"]').click();
    const request = await posted;
    const body = new URLSearchParams(request.postData() ?? '');

    expect(body.getAll('shipping_cost')).toStrictEqual(['45.5']);
    await expect(shipping).toHaveValue('45,5');
  });

  it('shows an error for text that is not a number and posts nothing', async ({
    baseURL,
    page,
  }) => {
    const dialog = await openSpanishForm(page, baseURL);
    const posts: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST') posts.push(request.url());
    });

    await fillDates(dialog);
    const shipping = await typeShippingCost(dialog, 'abc');
    await dialog.locator('button[type="submit"]').click();

    await expect(shipping).toBeFocused();
    await expect(shipping).toHaveAccessibleDescription(
      'Shipping Cost no es un número.',
    );
    await expect(shipping).toHaveValue('abc');
    expect(posts).toStrictEqual([]);
  });
});
