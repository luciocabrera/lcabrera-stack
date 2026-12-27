import { expect, test as it } from '@playwright/test';

import { EDIT_ORDER_PATH } from './order-form';

const ONE_FIELD_PER_TAB = [
  'order_date',
  'customer_name',
  'quantity',
  'unit_price',
  'shipping_city',
  'billing_city',
  'payment_method',
  'order_notes',
];

it('the form holds the fields of every tab as soon as a tab responds, on a slow machine', async ({
  page,
}) => {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.goto(EDIT_ORDER_PATH, { waitUntil: 'commit' });

  const names = await page.waitForFunction(() => {
    const tab = [...document.querySelectorAll('dialog [role="tab"]')].find(
      ({ textContent }) => textContent === 'Product',
    );
    const form = document.querySelector<HTMLFormElement>('dialog form');

    if (form === null || !(tab instanceof HTMLElement)) return false;

    tab.click();

    return tab.getAttribute('aria-selected') === 'true'
      ? new FormData(form).keys().toArray()
      : false;
  });

  expect(await names.jsonValue()).toEqual(
    expect.arrayContaining(ONE_FIELD_PER_TAB),
  );
});
