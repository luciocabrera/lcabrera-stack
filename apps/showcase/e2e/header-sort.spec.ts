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

const sumPixels = (lengths: readonly string[]) =>
  lengths.reduce(
    (total, length) => total + Number(length.replace('px', '')),
    0,
  );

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

it('the sort sign leaves the label the room the declared minimum gives it', async ({
  page,
}) => {
  await openOrders(page);
  const { button, cellEdges, menu, sign } = await columnHeader(
    page,
    'Order Date',
  ).evaluate((header) => {
    const readPart = (selector: string) => {
      const part = header.querySelector(selector);

      if (part === null) throw new Error(`Missing ${selector}`);

      const { marginLeft, paddingLeft, paddingRight } = getComputedStyle(part);

      return {
        marginLeft,
        paddings: [paddingLeft, paddingRight],
        width: part.getBoundingClientRect().width,
      };
    };
    const { borderRightWidth, paddingLeft, paddingRight } =
      getComputedStyle(header);

    return {
      button: readPart(
        ':scope button:has(> [data-testid="table-header-label"])',
      ),
      cellEdges: [borderRightWidth, paddingLeft, paddingRight],
      menu: readPart(':scope button[data-menu-id]'),
      sign: readPart(':scope [data-testid="table-header-sort-sign"]'),
    };
  });
  const declaredRoom = ORDER_DATE_MIN_WIDTH - menu.width - sumPixels(cellEdges);
  const room =
    button.width -
    sumPixels(button.paddings) -
    sign.width -
    sumPixels([sign.marginLeft]);

  expect(sign.width).toBeGreaterThan(0);
  expect(room).toBeGreaterThanOrEqual(declaredRoom);
});

it('a label adds its column to the sort without a message, and the menu gives one', async ({
  page,
}) => {
  await openOrders(page);
  const message = page.getByText('Table updated');
  const placeOf = (label: string) =>
    columnHeader(page, label).getByTestId('table-header-sort-place');

  await sortButton(page, 'Order Date').click();
  await expectSort(page, 'Order Date', 'ascending');
  await expect(placeOf('Order Date')).toHaveCount(0);

  await sortButton(page, 'Quantity').click();
  await expectSort(page, 'Quantity', 'ascending');
  await expectSort(page, 'Order Date', 'ascending');
  await expect(placeOf('Order Date')).toHaveText('1');
  await expect(placeOf('Quantity')).toHaveText('2');
  await expect(sortButton(page, 'Quantity')).toHaveAccessibleDescription(
    'Sort order: 2 of 2',
  );

  await sortButton(page, 'Order Date').click();
  await expectSort(page, 'Order Date', 'descending');
  await expect(placeOf('Order Date')).toHaveText('1');
  await expect(placeOf('Quantity')).toHaveText('2');
  await expect(message).toHaveCount(0);

  await openColumnMenu(page, 'Order Date');
  await clickMenuAction(page, 'Clear Sorting');
  await expectSort(page, 'Order Date', 'none');
  await expect(placeOf('Quantity')).toHaveCount(0);
  await expect(message).not.toHaveCount(0);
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
        height: header.getBoundingClientRect().height,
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
    places: ['1', '2', '3'],
  },
  {
    labels: ['Order Date', 'Customer', 'Quantity'],
    layout: 'virtual',
    open: async (page: Page) => {
      await openOrders(page);

      return grid(page);
    },
    places: ['1', '2', '3'],
  },
] as const;

for (const { labels, layout, open, places } of LAYOUTS) {
  it(`sorting by a label moves no column, cuts no label and keeps the header's height in a ${layout} table`, async ({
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
        await button.hover();
        await page.mouse.down();
        expect(await readHeaders(table)).toStrictEqual(before);
        await page.mouse.up();
        await expect(header).toHaveAttribute('aria-sort', sort);
        expect(await readHeaders(table)).toStrictEqual(before);
      }
    }

    await expect(table.getByTestId('table-header-sort-place')).toHaveText(
      places,
    );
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
  it(`a label fills the height of its header and is underlined under the mouse in a ${layout} table`, async ({
    page,
  }) => {
    const table = await open(page);
    const button = table.getByRole('button', { exact: true, name: labels[0] });
    const gaps = await button.evaluate((element) => {
      const cell = element.closest('th');

      if (cell === null) return [];

      const outer = cell.getBoundingClientRect();
      const inner = element.getBoundingClientRect();
      const { borderBottomWidth } = getComputedStyle(cell);

      return [
        inner.top - outer.top,
        outer.bottom -
          inner.bottom -
          Number(borderBottomWidth.replace('px', '')),
      ];
    });

    expect(gaps).toHaveLength(2);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(2);
    await page.mouse.move(0, 0);
    await expect(button).toHaveCSS('text-decoration-line', 'none');
    await button.hover();
    await expect(button).toHaveCSS('text-decoration-line', 'underline');
  });
}
