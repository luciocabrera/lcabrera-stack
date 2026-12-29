import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  boxOf,
  clickMenuAction,
  columnHeader,
  grid,
  openColumnMenu,
  openGrid,
} from './grid';
import { waitForHydration } from './hydration';
import { openTableCards, tableOf } from './table-cards';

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

it('a label under a pinned column scrolls into view when it takes the focus', async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 700 });
  await openOrders(page);
  await openColumnMenu(page, 'Customer');
  await clickMenuAction(page, 'Pin Left');

  const label = sortButton(page, 'Order Date');
  const pinned = columnHeader(page, 'Customer');
  const readHiddenWidth = async () => {
    const pinnedBox = await boxOf(pinned, 'Customer header');
    const labelBox = await boxOf(label, 'Order Date label');

    return Math.round(pinnedBox.x + pinnedBox.width - labelBox.x);
  };

  await columnHeader(page, 'Order Date')
    .getByRole('button', { name: 'Order Date column actions' })
    .focus();
  const shown = await readHiddenWidth();

  await grid(page).evaluate((table, distance) => {
    const container = table.closest('[data-testid="table-scroll-container"]');

    if (container !== null) container.scrollLeft += distance;
  }, 40 - shown);
  await expect.poll(readHiddenWidth).toBe(40);

  await page.keyboard.press('Shift+Tab');
  await expect(label).toBeFocused();
  await expect.poll(readHiddenWidth).toBeLessThanOrEqual(0);
});

const readHeaders = (table: Locator) =>
  table.evaluate((element) =>
    [...element.querySelectorAll(':scope thead tr:last-child th')].map(
      (header) => ({
        hasSign:
          header.querySelector('[data-testid="table-header-sort-sign"]') !==
          null,
        isSortable: header.hasAttribute('aria-sort'),
        labelWidth: header.querySelector('[data-testid="table-header-label"]')
          ?.clientWidth,
        width: header.getBoundingClientRect().width,
      }),
    ),
  );

const LAYOUTS = [
  {
    labels: ['Customer', 'Placed on', 'Total'],
    layout: 'static',
    open: async (page: Page) => {
      await openTableCards({ page });

      return tableOf(page, 'Deliveries');
    },
  },
  {
    labels: ['Order Date', 'Customer', 'Quantity'],
    layout: 'virtual',
    open: async (page: Page) => {
      await openOrders(page);

      return grid(page);
    },
  },
] as const;

for (const { labels, layout, open } of LAYOUTS) {
  it(`sorting by a label moves no column and cuts no label in a ${layout} table`, async ({
    page,
  }) => {
    const table = await open(page);
    const before = await readHeaders(table);

    for (const label of labels) {
      const header = table
        .getByRole('columnheader')
        .filter({ has: page.getByText(label, { exact: true }) });
      const button = header.getByRole('button', { exact: true, name: label });

      for (const sort of ['ascending', 'descending']) {
        await button.click();
        await expect(header).toHaveAttribute('aria-sort', sort);
        expect(await readHeaders(table)).toStrictEqual(before);
      }
    }
  });

  it(`every sortable header of a ${layout} table has a sign, sorted or not`, async ({
    page,
  }) => {
    const table = await open(page);
    const headers = await readHeaders(table);
    const sortable = headers.filter(({ isSortable }) => isSortable);

    expect(sortable.length).toBeGreaterThan(1);
    expect(sortable.filter(({ hasSign }) => !hasSign)).toStrictEqual([]);
  });
}
