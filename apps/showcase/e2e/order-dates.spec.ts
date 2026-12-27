import { expect, test as it } from '@playwright/test';

import { readDeliveredOrderId, readOrderDays } from './oracle';
import { openOrderForm } from './order-form';

it('an order opens for editing with its stored dates, and saves without touching them', async ({
  page,
}) => {
  const note = `Checked by the order dates test at ${new Date().toISOString()}.`;
  const orderId = await readDeliveredOrderId();
  const stored = await readOrderDays(orderId);
  const form = await openOrderForm(
    page,
    `/enterprise-orders/edit/${String(orderId)}`,
  );

  for (const { day, label, tab } of [
    { day: stored.orderDate, label: 'Order Date *', tab: 'Order' },
    { day: stored.customerSince, label: 'Customer Since *', tab: 'Customer' },
    { day: stored.paymentDate, label: 'Payment Date', tab: 'Payment' },
    { day: stored.shippedDate, label: 'Shipped Date', tab: 'Shipping' },
    { day: stored.deliveryDate, label: 'Delivery Date', tab: 'Shipping' },
  ]) {
    await form.getByRole('tab', { name: tab }).click();
    await expect(form.getByLabel(label)).toHaveValue(day);
  }

  await form.getByRole('tab', { name: 'Notes & Audit' }).click();
  await form.getByLabel('Order Notes').fill(note);
  await form.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(`/enterprise-orders/view/${String(orderId)}`);
  await expect(page.getByText(note)).toHaveCount(1);
  expect(await readOrderDays(orderId)).toEqual(stored);
});
