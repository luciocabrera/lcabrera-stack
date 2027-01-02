import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, openTableCards, tableOf } from './table-cards';

const ROOMY = 'Deliveries';

const NARROW = 'Deliveries in a narrow box';

const STOCK = 'Stock';

type ResizeArgs = { readonly box: Locator; readonly width: number };

const readOverflow = (box: Locator) =>
  box.evaluate((element) => {
    const { left, right } = element.getBoundingClientRect();

    return {
      escaping: [
        ...element.querySelectorAll(':scope :is(td, td *, button, select)'),
      ]
        .map((child) => child.getBoundingClientRect())
        .filter(
          (child) =>
            child.width > 0 &&
            (child.left < left - 1 || child.right > right + 1),
        ).length,
      page:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      table: element.scrollWidth - element.clientWidth,
    };
  });

const readFocus = (page: Page) =>
  page
    .locator(':focus')
    .evaluate(
      (element) => element.getAttribute('aria-label') ?? element.textContent,
    );

const resize = ({ box, width }: ResizeArgs) =>
  box.evaluate((element, target) => {
    const frame = element.closest<HTMLElement>('[data-layout="static"]');

    if (frame === null) throw new Error('The table has no frame.');

    const border = frame.offsetWidth - element.clientWidth;

    frame.style.boxSizing = 'border-box';
    frame.style.width = `${target + border}px`;

    return element.clientWidth;
  }, width);

const parcelsOf = (table: Locator) =>
  table
    .getByRole('link')
    .evaluateAll((links) =>
      links.map((link) => link.textContent?.slice(0, 10)),
    );

for (const width of [320, 390]) {
  it(`shows cards that fit a window ${width}px wide`, async ({ page }) => {
    await openTableCards({ page, width });

    for (const name of [ROOMY, NARROW]) {
      const table = tableOf(page, name);

      await expect(table.getByRole('columnheader')).toHaveCount(0);
      await expect(
        table.getByRole('cell', { name: /^Customer/u }).first(),
      ).toBeVisible();
      expect(await readOverflow(boxOf(table))).toStrictEqual({
        escaping: 0,
        page: 0,
        table: 0,
      });
    }
  });
}

it('follows the box of the table, not the window or the container around it', async ({
  page,
}) => {
  await openTableCards({ page });

  const roomy = tableOf(page, ROOMY);
  const narrow = tableOf(page, NARROW);

  await expect(roomy.getByRole('columnheader')).toHaveCount(10);
  await expect(narrow.getByRole('columnheader')).toHaveCount(0);
  await expect(boxOf(roomy).getByLabel('Sort by')).toBeHidden();
  await expect(boxOf(narrow).getByLabel('Sort by')).toBeVisible();
  expect(await readOverflow(boxOf(narrow))).toStrictEqual({
    escaping: 0,
    page: 0,
    table: 0,
  });
});

it('reads as a table in both layouts, with a label in the cells of a card', async ({
  page,
}) => {
  await openTableCards({ page });

  await expect(tableOf(page, ROOMY)).toMatchAriaSnapshot(`
    - table "Deliveries":
      - rowgroup:
        - row:
          - columnheader /Id/
          - columnheader /Parcel/
          - columnheader /Status/
          - columnheader /Customer/
      - rowgroup:
        - row:
          - cell "D-104"
          - cell "Parcel 104"
          - cell "On its way"
          - cell "Robin de Vries"
      - rowgroup:
        - row:
          - cell "Totals include tax"
  `);
  await expect(tableOf(page, NARROW)).toMatchAriaSnapshot(`
    - table "Deliveries in a narrow box":
      - rowgroup:
        - row:
          - cell "Parcel 104"
          - cell "On its way"
          - cell "Customer Robin de Vries"
      - rowgroup:
        - row:
          - cell "Totals include tax"
  `);
});

it('puts the title, the status and the actions on one line over the fields', async ({
  page,
}) => {
  await openTableCards({ page });

  const row = tableOf(page, NARROW).getByRole('row', { name: /Parcel 104/u });
  const [title, status, action, label, value] = await Promise.all(
    [
      row.getByRole('link'),
      row.getByText('On its way'),
      row.getByRole('button'),
      row.getByText('Customer'),
      row.getByText('Robin de Vries'),
    ].map((part) =>
      part.evaluate((element) => {
        const { bottom, left, right, top } = element.getBoundingClientRect();

        return { bottom, left, right, top };
      }),
    ),
  );

  if (!title || !status || !action || !label || !value)
    throw new Error('A part of the card is not rendered.');

  expect(status.left).toBeGreaterThan(title.right);
  expect(action.left).toBeGreaterThan(status.right);
  expect(status.top).toBeLessThan(title.bottom);
  expect(action.top).toBeLessThan(title.bottom);
  expect(label.top).toBeGreaterThanOrEqual(title.bottom);
  expect(label.left).toBeCloseTo(title.left, 0);
  expect(value.left).toBeGreaterThan(label.right);
  expect(value.top).toBeLessThan(label.bottom);
});

it('sorts from the keyboard, then moves through the cards from top to bottom', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, NARROW);
  const select = boxOf(table).getByLabel('Sort by');

  await select.focus();
  await page.keyboard.type('Total');
  await expect(select).toHaveValue('total');
  await expect
    .poll(() => parcelsOf(table))
    .toStrictEqual(['Parcel 101', 'Parcel 104', 'Parcel 107']);

  await page.keyboard.press('Tab');
  expect(await readFocus(page)).toBe('Sort direction: Ascending');
  await page.keyboard.press('Enter');
  await expect
    .poll(() => parcelsOf(table))
    .toStrictEqual(['Parcel 107', 'Parcel 104', 'Parcel 101']);
  expect(await readFocus(page)).toBe('Sort direction: Descending');

  const visited: (null | string)[] = [];

  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press('Tab');
    visited.push(await readFocus(page));
  }

  expect(visited).toStrictEqual([
    'Clear sorting',
    'Add another sort',
    'Parcel 107',
    'Open Parcel 107',
    'Parcel 104',
    'Open Parcel 104',
  ]);
});

it('adds and removes a second sort from the keyboard', async ({ page }) => {
  await openTableCards({ page });

  const table = tableOf(page, NARROW);
  const box = boxOf(table);

  await box.getByLabel('Sort by').selectOption('total');

  const add = box.getByRole('button', { name: 'Add another sort' });

  await expect(add.getByText('Add another sort')).toBeVisible();
  await add.focus();
  await page.keyboard.press('Enter');
  await expect(box.getByLabel('Then by')).toBeFocused();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  expect(await readFocus(page)).toMatch(/^Remove the sort by /u);
  await page.keyboard.press('Enter');
  await expect(box.getByLabel('Then by')).toHaveCount(0);
  expect(await readFocus(page)).toBe('Add another sort');
});

for (const { below, width } of [
  { below: '40rem', width: 640 },
  { below: '48rem', width: 768 },
  { below: '56rem', width: 896 },
  { below: '64rem', width: 1024 },
]) {
  it(`shows cards just under ${below} and a table from there on`, async ({
    page,
  }) => {
    await openTableCards({ page });
    await page.getByLabel('Cards below').selectOption(below);

    const table = tableOf(page, STOCK);
    const box = boxOf(table);
    const headers = table.getByRole('columnheader');

    expect(await resize({ box, width: width - 1 })).toBe(width - 1);
    await expect(headers).toHaveCount(0);
    await expect
      .poll(() => readOverflow(box))
      .toMatchObject({ escaping: 0, table: 0 });

    expect(await resize({ box, width })).toBe(width);
    await expect(headers).toHaveCount(8);
  });
}

for (const density of ['dense', 'compact', 'comfortable', 'spacious']) {
  it(`lines the sort up with the cards at the ${density} density`, async ({
    page,
  }) => {
    await openTableCards({ page });
    await page.getByLabel('Card density').selectOption(density);

    const cards = boxOf(tableOf(page, NARROW));
    await cards.getByLabel('Sort by').selectOption('total');
    await expect(
      cards.getByRole('button', { name: 'Clear sorting' }),
    ).toBeVisible();

    const edges = await cards.evaluate((box) => {
      const boundsOf = (selector: string) => {
        const element = box.querySelector(selector);

        if (element === null) throw new Error(`No ${selector} in the table.`);

        return element.getBoundingClientRect();
      };

      return {
        cardLeft: boundsOf(':scope tbody [data-column-key="parcel"]').left,
        cardRight: boundsOf(':scope tbody [data-column-key="actions"]').right,
        sortLeft: boundsOf(':scope [data-testid="table-cards-sort"] select')
          .left,
        sortRight: boundsOf(
          ':scope [data-testid="table-cards-sort"] > div button:last-of-type',
        ).right,
      };
    });

    expect(edges.sortLeft).toBeCloseTo(edges.cardLeft, 1);
    expect(edges.sortRight).toBeCloseTo(edges.cardRight, 1);
  });
}

it('fits a badge that does not wrap in a padded box at 320px', async ({
  page,
}) => {
  await openTableCards({ page, width: 320 });

  const table = tableOf(page, STOCK);

  expect(await readOverflow(boxOf(table))).toStrictEqual({
    escaping: 0,
    page: 0,
    table: 0,
  });
});

it('gives a full value the width of the card under the fields', async ({
  page,
}) => {
  await openTableCards({ page, width: 390 });

  const row = tableOf(page, STOCK).getByRole('row', { name: /Vase/u });
  const cell = row.getByRole('cell', { name: /^Changes/u });
  const parts = [
    row,
    cell,
    row.getByRole('cell', { name: /^Shelf/u }),
    cell.getByText('Changes'),
  ];
  const [card, full, last, label] = await Promise.all(
    parts.map((part) => part.boundingBox()),
  );

  if (!card || !full || !last || !label)
    throw new Error('A part of the card is not rendered.');

  expect(full.x - card.x).toBeCloseTo(
    card.x + card.width - full.x - full.width,
    0,
  );
  expect(full.width).toBeGreaterThan(card.width - 32);
  expect(full.y).toBeGreaterThanOrEqual(last.y + last.height);
  expect(label.width).toBe(1);
});

it('leaves a line without a value out of the card and keeps its cell in the table', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, STOCK);
  const box = boxOf(table);

  await resize({ box, width: 400 });
  await expect(table.getByRole('cell', { name: /^Supplier/u })).toHaveCount(1);
  await expect(table.getByRole('cell', { name: 'Count 0' })).toBeVisible();
  await expect(
    table.getByRole('cell', { exact: true, name: 'Fragile: No' }),
  ).toHaveCount(2);

  await resize({ box, width: 900 });
  await expect(table.locator('tbody').getByRole('cell')).toHaveCount(24);
});

it('lines a badge and an action up with a title of one line, with a picture and of several lines', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, STOCK);

  await resize({ box: boxOf(table), width: 360 });

  const rows = await table.locator('tbody > tr').evaluateAll((elements) =>
    elements.map((row) => {
      const middleOf = (rect: DOMRect | undefined) =>
        rect === undefined ? Number.NaN : rect.top + rect.height / 2;
      const [title, status] = row.children;
      const text = document.createRange();
      const [name] = title?.querySelectorAll(':scope span > span') ?? [];

      if (name === undefined || status === undefined)
        throw new Error('The card has no title or no badge.');

      text.selectNodeContents(name);

      const [firstLine] = text.getClientRects();

      if (firstLine === undefined) throw new Error('The title has no text.');

      return {
        action: middleOf(
          row
            .querySelector(':scope button[aria-label^="Open"]')
            ?.getBoundingClientRect(),
        ),
        badge: middleOf(
          status.querySelector(':scope span')?.getBoundingClientRect(),
        ),
        lines: text.getClientRects().length,
        titleBottom: firstLine.bottom,
        titleTop: firstLine.top,
      };
    }),
  );

  const [oneLine, withPicture, manyLines] = rows.map(({ lines }) => lines);

  expect([oneLine, withPicture]).toStrictEqual([1, 1]);
  expect(manyLines).toBeGreaterThan(2);

  for (const { action, badge, titleBottom, titleTop } of rows) {
    expect(badge).toBeGreaterThan(titleTop);
    expect(badge).toBeLessThan(titleBottom);
    expect(Math.abs(action - badge)).toBeLessThanOrEqual(2);
  }
});

for (const theme of ['light', 'dark']) {
  it(`keeps a card without stripes and with a line under it in ${theme}`, async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: 'react-router-theme',
        url: it.info().project.use.baseURL ?? '',
        value: theme,
      },
    ]);
    await openTableCards({ page });

    await expect(page.locator('html')).toHaveCSS('color-scheme', theme);

    const rows = tableOf(page, NARROW).locator('tbody > tr');
    const looks = await rows.evaluateAll((elements) =>
      elements.map((element) => {
        const { backgroundColor, borderBottomWidth } =
          getComputedStyle(element);

        return { backgroundColor, borderBottomWidth };
      }),
    );

    expect(
      looks.map(({ borderBottomWidth }) => borderBottomWidth),
    ).toStrictEqual(['1px', '1px', '0px']);
    expect(
      new Set(looks.map(({ backgroundColor }) => backgroundColor)).size,
    ).toBe(1);
  });
}

it.describe('the first paint, without JavaScript', () => {
  it.use({ javaScriptEnabled: false });

  it('already shows the cards', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 390 });
    await page.goto('/');

    const table = tableOf(page, ROOMY);

    await expect(
      table.getByRole('cell', { name: /^Customer/u }).first(),
    ).toBeVisible();
    await expect(table.getByRole('columnheader')).toHaveCount(0);
  });
});

for (const width of [390, 1440]) {
  it(`outlines a badge, neutral or not, and keeps it inside its cell at ${width}px`, async ({
    page,
  }) => {
    await openTableCards({ page, width });

    const table = tableOf(page, STOCK);
    const badges = await Promise.all(
      ['Sold out', 'A 12'].map((label) =>
        table
          .getByText(label, { exact: true })
          .first()
          .evaluate((badge) => {
            const cell = badge.closest('td');

            if (cell === null) throw new Error('The badge has no cell.');

            const inner = badge.getBoundingClientRect();
            const outer = cell.getBoundingClientRect();
            const { boxShadow, color } = getComputedStyle(badge);

            return {
              hasEdge: boxShadow.startsWith(color),
              hasSpace: inner.top > outer.top && inner.bottom < outer.bottom,
            };
          }),
      ),
    );

    expect(badges).toStrictEqual([
      { hasEdge: true, hasSpace: true },
      { hasEdge: true, hasSpace: true },
    ]);
  });
}

it('has no bar over the cards when the settings button and the sort are not there', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Repairs in a narrow box');
  const frame = boxOf(table).locator('..');
  const bar = frame.getByTestId('table-corner-bar');

  await expect(bar.getByRole('button')).toBeVisible();

  await page.setViewportSize({ height: 900, width: 390 });
  await expect(bar.getByRole('button')).toHaveCount(0);
  await expect(bar).toBeHidden();
  await expect(async () => {
    const box = await boxOf(table).boundingBox();
    const outside = await frame.boundingBox();

    expect(
      (box?.y ?? Number.POSITIVE_INFINITY) - (outside?.y ?? 0),
    ).toBeLessThan(2);
  }).toPass({ timeout: 10_000 });
});
