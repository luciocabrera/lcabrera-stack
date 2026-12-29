import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, columnHeader, grid, openGrid } from './grid';
import { waitForHydration } from './hydration';

const ORDER_DATE_MIN_WIDTH = 120;

const openOrders = async (page: Page) => {
  await openGrid(page);
  await waitForHydration(page, 'table tbody');
};

const sortButton = (page: Page, label: string) =>
  columnHeader(page, label).getByRole('button', { exact: true, name: label });

const expectSort = (page: Page, label: string, sort: string) =>
  expect(columnHeader(page, label)).toHaveAttribute('aria-sort', sort);

it('the keyboard sorts from a header label, which keeps the focus and shows it', async ({
  page,
}) => {
  await openOrders(page);
  const button = sortButton(page, 'Order Date');

  await button.focus();
  await page.keyboard.press('Enter');
  await expectSort(page, 'Order Date', 'ascending');
  await page.keyboard.press('Space');
  await expectSort(page, 'Order Date', 'descending');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
});

it('the sort sign leaves the label as wide as the declared minimum gives it', async ({
  page,
}) => {
  await openOrders(page);
  const widths = await columnHeader(page, 'Order Date').evaluate((header) => {
    const widthOf = (selector: string) =>
      header.querySelector(selector)?.getBoundingClientRect().width ?? 0;
    const { borderRightWidth, paddingLeft, paddingRight } =
      getComputedStyle(header);

    return {
      chrome: [borderRightWidth, paddingLeft, paddingRight].reduce(
        (total, length) => total + Number(length.replace('px', '')),
        widthOf(':scope button[data-menu-id]'),
      ),
      label: widthOf(':scope [data-testid="table-header-label"]'),
      sign: widthOf(':scope [data-testid="table-header-sort-sign"]'),
    };
  });

  expect(widths.sign).toBeGreaterThan(0);
  expect(widths.label).toBeGreaterThanOrEqual(
    ORDER_DATE_MIN_WIDTH - widths.chrome,
  );
});

it('a header stands over its column when sortable columns are pinned', async ({
  page,
}) => {
  await openOrders(page);

  for (const label of ['Order Date', 'Quantity']) {
    await page
      .getByRole('button', { exact: true, name: `${label} column actions` })
      .click();
    await page.getByRole('button', { exact: true, name: 'Pin Left' }).click();
  }

  await expect(async () => {
    const edges = await grid(page).evaluate((table) =>
      ['thead tr:last-child', 'tbody tr[aria-rowindex]'].map((row) =>
        [...(table.querySelector(row)?.children ?? [])]
          .slice(0, 3)
          .map((cell) => {
            const { left, right } = cell.getBoundingClientRect();

            return [Math.round(left), Math.round(right)];
          }),
      ),
    );

    expect(edges[0]).toHaveLength(3);
    expect(edges[1]).toStrictEqual(edges[0]);
    expect(edges[0]?.[1]?.[0]).toBe(edges[0]?.[0]?.[1]);
  }).toPass();
});

it('dragging the resize handle does not sort the column', async ({ page }) => {
  await openOrders(page);
  const handle = page.getByRole('separator', {
    name: 'Resize Order Date column',
  });
  const before = await handle.getAttribute('aria-valuenow');
  const box = await boxOf(handle, 'Order Date resize handle');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 5 });
  await page.mouse.up();

  await expect(handle).not.toHaveAttribute('aria-valuenow', before ?? '');
  await expectSort(page, 'Order Date', 'none');
});
