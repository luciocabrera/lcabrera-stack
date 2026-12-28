import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { bodyCells, openGrid, scrollContainer, scrollToEnd } from './grid';
import { waitForHydration } from './hydration';
import { readDeliveredOrderId, readOrderDates, readOrderDays } from './oracle';
import { openOrderForm } from './order-form';

const readShownDates = async (page: Page) => {
  const shown = await bodyCells(page, 'order_number').evaluateAll((cells) =>
    cells.map((cell) => ({
      date:
        cell.closest('tr')?.querySelector('[data-column-key="order_date"]')
          ?.textContent ?? '',
      orderNumber: cell.textContent ?? '',
    })),
  );

  return Object.fromEntries(
    shown.map(({ date, orderNumber }) => {
      const day = new Date(`${date} UTC`);

      return [
        orderNumber,
        Number.isNaN(day.getTime()) ? date : day.toISOString().slice(0, 10),
      ];
    }),
  );
};

for (const timezoneId of ['America/New_York', 'Asia/Tokyo']) {
  it.describe(`a browser in ${timezoneId}`, () => {
    it.use({ timezoneId });

    it('shows the stored day of an order on the first page and on a later one', async ({
      page,
    }) => {
      let laterPageCount = 0;

      page.on('response', (response) => {
        if (
          response.url().includes('/_api/enterprise-orders/paginated') &&
          response.ok()
        )
          laterPageCount += 1;
      });

      await openGrid(page);
      await expect(bodyCells(page, 'order_date').first()).toBeVisible();
      await waitForHydration(page, '[data-testid="table-body-cell"]');

      const [firstOrder = ''] = await bodyCells(
        page,
        'order_number',
      ).allTextContents();
      const firstOrderCell = bodyCells(page, 'order_number').filter({
        hasText: firstOrder,
      });

      await expect
        .poll(async () => {
          await scrollToEnd(page);

          return laterPageCount;
        })
        .toBeGreaterThan(0);
      await scrollToEnd(page);
      await expect(firstOrderCell).toHaveCount(0);

      const later = await readShownDates(page);

      await scrollContainer(page).evaluate((element) => {
        element.scrollTop = 0;
      });
      await expect(firstOrderCell).toBeVisible();

      const first = await readShownDates(page);

      expect(Object.keys(first)).toContain(firstOrder);
      expect(first).toStrictEqual(await readOrderDates(Object.keys(first)));
      expect(later).toStrictEqual(await readOrderDates(Object.keys(later)));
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
