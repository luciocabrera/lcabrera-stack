import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { bodyCells, openGrid, scrollContainer, scrollToEnd } from './grid';
import { waitForHydration } from './hydration';
import { readCustomerName, withLockedOrder, writeCustomerName } from './oracle';
import { fillRequiredFields } from './order-form';

const LIST = '/enterprise-orders';
const NEWEST_FIRST = `?sorting=${encodeURIComponent('{"order_id":"desc"}')}`;
const PAGE_REQUEST = '/_api/enterprise-orders/paginated';

const openOrders = async (page: Page, search = '') => {
  await openGrid(page, `${LIST}${search}`);
  await waitForHydration(page, '[data-testid="table-body-cell"]');
};

const readTop = (page: Page) =>
  scrollContainer(page).evaluate((element) => Math.round(element.scrollTop));

const scrollPastThirdPage = async (page: Page) => {
  let pageCount = 1;

  page.on('response', (response) => {
    if (response.url().includes(PAGE_REQUEST) && response.ok()) pageCount += 1;
  });

  await expect
    .poll(async () => {
      await scrollToEnd(page);

      return pageCount;
    })
    .toBeGreaterThan(3);
  await scrollContainer(page).evaluate((element) => {
    element.scrollTop -= element.clientHeight * 2;
  });
  await expect(bodyCells(page, 'order_number').first()).toBeVisible();
};

const recordTops = (page: Page) =>
  scrollContainer(page).evaluateHandle((element) => {
    const tops = new Set<number>();
    const record = () => {
      tops.add(
        element.isConnected ? Math.round(element.scrollTop) : Number.NaN,
      );
      globalThis.requestAnimationFrame(record);
    };

    record();

    return tops;
  });

const readRowInView = (page: Page) =>
  scrollContainer(page).evaluate((element) => {
    const { bottom, height, top } = element.getBoundingClientRect();
    const cell = [
      ...element.querySelectorAll('[data-column-key="order_number"]'),
    ].find((candidate) => {
      const place = candidate.getBoundingClientRect();

      return place.top > top + height / 2 && place.bottom < bottom - 50;
    });

    return cell?.textContent ?? '';
  });

const findRowInView = async (page: Page) => {
  await expect.poll(() => readRowInView(page)).toMatch(/^ORD-/u);

  return readRowInView(page);
};

const rowOf = (page: Page, orderNumber: string) =>
  page.locator('tbody [role="row"]').filter({ hasText: orderNumber });

const chooseRowAction = async (
  page: Page,
  orderNumber: string,
  action: string,
) => {
  await rowOf(page, orderNumber)
    .getByRole('button', { name: /^Row actions/u })
    .click();
  await page
    .locator('[popover]:popover-open')
    .getByRole(action.startsWith('Delete') ? 'button' : 'link', {
      name: action,
    })
    .click();
};

const closePanel = async (page: Page) => {
  const panel = page.getByRole('dialog');

  await panel.getByRole('button', { exact: true, name: 'Close' }).click();
  await expect(panel).toHaveCount(0);
};

for (const { name, search } of [
  { name: 'a list', search: '' },
  { name: 'a sorted list', search: NEWEST_FIRST },
]) {
  it(`keeps ${name} where it is while the panel of a later row opens and closes`, async ({
    page,
  }) => {
    await openOrders(page, search);
    await scrollPastThirdPage(page);

    const orderNumber = await findRowInView(page);
    const top = await readTop(page);
    const tops = await recordTops(page);

    expect(top).toBeGreaterThan(0);

    for (const attempt of ['first', 'second']) {
      const answer = page.waitForResponse((response) =>
        /\/view\/\d+\.data/u.test(response.url()),
      );

      await chooseRowAction(page, orderNumber, 'View Order');
      await expect(
        page.getByRole('dialog', { name: orderNumber }),
        `on the ${attempt} opening`,
      ).toBeVisible();

      const response = await answer;

      await response.finished();
      await closePanel(page);
      await expect(page).toHaveURL(
        new URL(`${LIST}${search}`, page.url()).href,
      );
      await expect(rowOf(page, orderNumber)).toBeInViewport();
    }

    expect(await tops.evaluate((seen) => [...seen])).toEqual([top]);

    await page.goBack();
    await expect(page.getByRole('dialog', { name: orderNumber })).toBeVisible();
    expect(await readTop(page)).toBe(top);
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await readTop(page)).toBe(top);

    await page.locator('a[href="/swatches"]').first().click();
    await page.waitForURL('**/swatches');
    await page.goBack();
    await expect.poll(() => readTop(page)).toBe(top);
    await expect(rowOf(page, orderNumber)).toBeInViewport();
  });
}

it('shows an added, an edited and a deleted row, and keeps the list in place after', async ({
  page,
}) => {
  await openOrders(page, NEWEST_FIRST);

  const panel = page.getByRole('dialog');
  const newest = bodyCells(page, 'order_number').first();
  const before = await newest.textContent();

  await page.getByRole('link', { name: /^Create/u }).click();
  await fillRequiredFields(page);
  await panel.getByRole('button', { name: 'Create Order' }).click();
  await expect(panel.getByRole('heading', { name: 'New Order' })).toHaveCount(
    0,
  );
  await expect(page).toHaveURL(/\/view\/\d+\?sorting=/u);
  await expect(newest).not.toHaveText(before ?? '');

  const added = (await newest.textContent()) ?? '';

  await closePanel(page);
  await expect(newest).toHaveText(added);

  await chooseRowAction(page, added, 'Edit Order');
  await panel.getByRole('tab', { exact: true, name: 'Customer' }).click();
  await panel.locator('[name="customer_name"]').fill('Grace Hopper');
  await panel.getByRole('button', { name: 'Save Changes' }).click();
  await expect(panel.getByRole('heading', { name: 'Edit' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/view\/\d+\?sorting=/u);
  await closePanel(page);
  await expect(rowOf(page, added)).toContainText('Grace Hopper');

  page.once('dialog', (question) => question.accept());
  await chooseRowAction(page, added, 'Delete Order');
  await expect(rowOf(page, added)).toHaveCount(0);
  await expect(newest).toHaveText(before ?? '');

  await scrollPastThirdPage(page);

  const later = await findRowInView(page);
  const top = await readTop(page);

  await chooseRowAction(page, later, 'View Order');
  await expect(page.getByRole('dialog', { name: later })).toBeVisible();
  await closePanel(page);
  await expect(rowOf(page, later)).toBeInViewport();
  expect(await readTop(page)).toBe(top);
});

for (const { leave, name } of [
  {
    leave: (page: Page) =>
      page
        .getByRole('dialog')
        .first()
        .getByRole('button', { exact: true, name: 'Close' })
        .click(),
    name: 'closed',
  },
  { leave: (page: Page) => page.goBack(), name: 'left with Back' },
]) {
  it(`shows a save that ends after its panel is ${name}, at the next panel`, async ({
    page,
  }) => {
    await openOrders(page);

    const orderNumber = await findRowInView(page);
    const nameBefore = (await readCustomerName(orderNumber)) ?? '';
    const nameAfter = `Saved late, ${name}`;

    try {
      await withLockedOrder(orderNumber, async () => {
        await chooseRowAction(page, orderNumber, 'Edit Order');

        const panel = page.getByRole('dialog').first();

        await panel.getByRole('tab', { exact: true, name: 'Customer' }).click();
        await panel.locator('[name="customer_name"]').fill(nameAfter);

        const save = page.waitForRequest(
          (request) => request.method() === 'POST',
        );

        await panel.getByRole('button', { name: 'Save Changes' }).click();
        await save;
        await leave(page);
        await page
          .getByRole('dialog', { name: 'Discard changes?' })
          .getByRole('button', { name: 'Discard Changes' })
          .click();
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect(rowOf(page, orderNumber)).toContainText(nameBefore);

        await chooseRowAction(page, orderNumber, 'View Order');
        await closePanel(page);
        await expect(rowOf(page, orderNumber)).toContainText(nameBefore);
      });
      await expect.poll(() => readCustomerName(orderNumber)).toBe(nameAfter);

      await chooseRowAction(page, orderNumber, 'View Order');
      await expect(
        page.getByRole('dialog', { name: orderNumber }),
      ).toBeVisible();
      await expect(rowOf(page, orderNumber)).toContainText(nameAfter);
    } finally {
      await writeCustomerName(orderNumber, nameBefore);
    }
  });
}

it('shows a save whose action answers 500 after it wrote', async ({ page }) => {
  await openOrders(page);

  const orderNumber = await findRowInView(page);
  const nameBefore = (await readCustomerName(orderNumber)) ?? '';
  const nameAfter = 'Saved, then failed';

  await page.route(/\/edit\/\d+\.data/u, async (route) => {
    if (route.request().method() !== 'POST') return route.continue();

    await route.fetch({ maxRedirects: 0 });

    const withoutName = new URLSearchParams(route.request().postData() ?? '');

    withoutName.set('customer_name', '');

    const refusal = await route.fetch({ postData: withoutName.toString() });

    return route.fulfill({ response: refusal, status: 500 });
  });

  try {
    await chooseRowAction(page, orderNumber, 'Edit Order');

    const panel = page.getByRole('dialog').first();
    const answer = page.waitForResponse(
      (response) => response.request().method() === 'POST',
    );

    await panel.getByRole('tab', { exact: true, name: 'Customer' }).click();
    await panel.locator('[name="customer_name"]').fill(nameAfter);
    await panel.getByRole('button', { name: 'Save Changes' }).click();

    const response = await answer;

    expect(response.status()).toBe(500);
    expect(await readCustomerName(orderNumber)).toBe(nameAfter);
    await expect(rowOf(page, orderNumber)).toContainText(nameAfter);
  } finally {
    await writeCustomerName(orderNumber, nameBefore);
  }
});
