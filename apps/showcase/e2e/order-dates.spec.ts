import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { bodyCells, openGrid, scrollToEnd } from './grid';
import { readDeliveredOrderId, readOrderDates, readOrderDays } from './oracle';
import { openOrderForm } from './order-form';

const readShownDates = async (page: Page) => {
  const [orderNumbers = [], dates = []] = await Promise.all(
    ['order_number', 'order_date'].map((columnKey) =>
      bodyCells(page, columnKey).allTextContents(),
    ),
  );

  return Object.fromEntries(
    orderNumbers.map((orderNumber, index) => [
      orderNumber,
      new Date(`${dates[index] ?? ''} UTC`).toISOString().slice(0, 10),
    ]),
  );
};

for (const timezoneId of ['America/New_York', 'Asia/Tokyo']) {
  it.describe(`a browser in ${timezoneId}`, () => {
    it.use({ timezoneId });

    it('shows the stored day of an order on the first page and on a later one', async ({
      page,
    }) => {
      const problems: string[] = [];

      page.on('console', (message) => {
        if (/hydrat/iu.test(message.text())) problems.push(message.text());
      });

      await openGrid(page);
      await expect(bodyCells(page, 'order_date').first()).toBeVisible();

      const first = await readShownDates(page);
      const laterPage = page.waitForResponse(
        (response) =>
          response.url().includes('/_api/enterprise-orders/paginated') &&
          response.ok(),
      );

      await scrollToEnd(page);
      await laterPage;
      await scrollToEnd(page);
      await expect(
        bodyCells(page, 'order_number').filter({
          hasText: Object.keys(first)[0],
        }),
      ).toHaveCount(0);

      const later = await readShownDates(page);

      expect(Object.keys(first).length).toBeGreaterThan(0);
      expect(first).toStrictEqual(await readOrderDates(Object.keys(first)));
      expect(later).toStrictEqual(await readOrderDates(Object.keys(later)));
      expect(problems).toStrictEqual([]);
    });
  });
}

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
