import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

type OpenArgs = { readonly page: Page; readonly width?: number };

const TOGGLE = 'button[aria-label="All changes of S-3"]';

const FOOTER = '[data-testid="table-lines-footer"]';

const ROOMY = 'Changes';

const NARROW = 'Changes in a narrow box';

const open = async ({ page, width = 1440 }: OpenArgs) => {
  await page.setViewportSize({ height: 900, width });
  await page.goto('/');
  await waitForHydration(page, TOGGLE);
};

const rowOf = (page: Page, name: string) =>
  page
    .getByRole('table', { exact: true, name })
    .locator(':scope > tbody')
    .first();

const readTops = (cells: Locator) =>
  cells.evaluateAll((elements) =>
    elements.map((element) => {
      const range = document.createRange();

      range.selectNodeContents(element);

      return Math.round(range.getBoundingClientRect().top);
    }),
  );

it('is a table with room, its row spanning the lines from the top', async ({
  page,
}) => {
  await open({ page });

  const row = rowOf(page, ROOMY);

  await expect(row).toHaveCSS('display', 'table-row-group');
  await expect(row.locator('td[rowspan="3"]')).toHaveCount(3);

  const tops = await readTops(
    row.locator(
      ':scope > tr:first-child > :is([data-column-key="person"], [data-column-key="field"])',
    ),
  );

  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
});

it('cuts no heading', async ({ page }) => {
  await open({ page });

  const labels = page
    .getByRole('table', { exact: true, name: ROOMY })
    .getByTestId('table-header-label');

  await expect(labels).toHaveCount(6);
  expect(
    await labels.evaluateAll((elements) =>
      elements
        .filter(({ clientWidth, scrollWidth }) => scrollWidth > clientWidth)
        .map(({ textContent }) => textContent),
    ),
  ).toStrictEqual([]);
});

it('puts the button under the lines, as wide as their columns', async ({
  page,
}) => {
  await open({ page });

  const row = rowOf(page, ROOMY);
  const boxOf = async (selector: string) => {
    const box = await row.locator(selector).boundingBox();

    if (box === null) throw new Error(`${selector} is not drawn.`);

    return {
      bottom: box.y + box.height,
      left: box.x,
      right: box.x + box.width,
    };
  };
  const footer = await boxOf(FOOTER);
  const field = await boxOf('tr:first-child > [data-column-key="field"]');
  const after = await boxOf('tr:first-child > [data-column-key="after"]');
  const person = await boxOf('tr:first-child > [data-column-key="person"]');

  expect(Math.abs(footer.left - field.left)).toBeLessThanOrEqual(1);
  expect(Math.abs(footer.right - after.right)).toBeLessThanOrEqual(1);
  expect(Math.abs(footer.bottom - person.bottom)).toBeLessThanOrEqual(1);
});

it('is one card per row in a narrow box of a wide window', async ({ page }) => {
  await open({ page });

  const row = rowOf(page, NARROW);
  const cell = (line: number, column: string) =>
    row.locator(
      `:scope > tr:nth-child(${line}) > [data-column-key="${column}"]`,
    );

  await expect(row).toHaveCSS('display', 'flex');

  const boxes = await Promise.all(
    [
      cell(1, 'savedAt'),
      cell(1, 'field'),
      cell(1, 'before'),
      cell(1, 'after'),
      cell(2, 'field'),
      cell(2, 'after'),
      row.locator(FOOTER),
    ].map((locator) => locator.boundingBox()),
  );
  const tops = boxes.map((box) => box?.y ?? 0);

  expect(tops).toStrictEqual(tops.toSorted((a, b) => a - b));
  expect(new Set(tops).size).toBe(tops.length);
  await expect(cell(2, 'before')).toBeHidden();
});

it('keeps its rows and cells for assistive technology in a card', async ({
  page,
}) => {
  await open({ page });

  const table = page.getByRole('table', { exact: true, name: NARROW });

  await expect(table.getByRole('row')).toHaveCount(6);
  await expect(table.getByRole('cell', { name: 'After North' })).toHaveCount(1);
});

for (const width of [390, 1440]) {
  it(`keeps the focus on the button when lines come and go, ${width}px wide`, async ({
    page,
  }) => {
    await open({ page, width });

    const row = rowOf(page, ROOMY);
    const toggle = row.locator(TOGGLE);

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(row.locator(':scope > tr')).toHaveCount(4);
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(row.locator(':scope > tr')).toHaveCount(3);
    await expect(toggle).toBeFocused();
  });
}

it('fits a phone', async ({ page }) => {
  await open({ page, width: 320 });
  await expect(rowOf(page, ROOMY)).toHaveCSS('display', 'flex');

  expect(
    await page
      .locator('html')
      .evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(0);
});
