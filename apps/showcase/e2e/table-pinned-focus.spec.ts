import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  clickMenuAction,
  firstBodyCell,
  openColumnMenu,
  openGrid,
  scrollHorizontally,
} from './grid';
import { boxOf, openTableCards, tableOf } from './table-cards';

const BACK = Array.from({ length: 6 }, () => 'Shift+Tab');

const FORWARD = Array.from({ length: 6 }, () => 'Tab');

const readHiddenWidth = (page: Page) =>
  page
    .locator('body, :focus')
    .last()
    .evaluate((control) => {
      const cell = control.closest('td, th');
      const box = control.closest('[data-testid="table-scroll-container"]');

      if (cell === null || box === null) return;

      const edgesOf = (side: string) =>
        [
          ...box.querySelectorAll(
            `:scope thead [data-pin-side="${CSS.escape(side)}"]`,
          ),
        ].map((header) => header.getBoundingClientRect());
      const { outlineOffset, outlineStyle, outlineWidth } =
        getComputedStyle(control);
      const ring =
        outlineStyle === 'none'
          ? 0
          : Math.max(
              0,
              Number(outlineOffset.replace('px', '')) +
                Number(outlineWidth.replace('px', '')),
            );
      const { left, right } = control.getBoundingClientRect();

      if (cell.matches('[data-pin-side]')) return 0;

      const room = box.scrollWidth - box.clientWidth - box.scrollLeft;

      return Math.max(
        ...edgesOf('left').map((edge) =>
          Math.min(edge.right - left + ring, box.scrollLeft),
        ),
        ...edgesOf('right').map((edge) =>
          Math.min(right - edge.left + ring, room),
        ),
      );
    });

it('keeps every control that takes the focus beside the pinned columns', async ({
  page,
}) => {
  await openTableCards({ page, width: 460 });

  const table = tableOf(page, 'Repairs');
  const box = boxOf(table);

  await box
    .locator('..')
    .getByRole('combobox', { name: 'View' })
    .selectOption('table');

  for (const [column, side] of [
    ['Item', 'Pin Left'],
    ['Price', 'Pin Right'],
  ] as const) {
    await table
      .getByRole('button', { name: `${column} column actions` })
      .click();
    await clickMenuAction(page, side);
  }

  await expect(table.locator('thead [data-pin-side]')).toHaveCount(2);
  await box.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  await table.getByRole('textbox', { name: 'Note for Oak chair' }).focus();

  for (const key of [...BACK, ...FORWARD]) {
    await page.keyboard.press(key);
    await expect.poll(() => readHiddenWidth(page)).toBeLessThanOrEqual(1);
  }
});

it('keeps the focused cell beside a pinned column in a virtual table', async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 700 });
  await openGrid(page);
  await openColumnMenu(page, 'Customer');
  await clickMenuAction(page, 'Pin Left');
  await firstBodyCell(page, 'customer_name').click();
  await scrollHorizontally(page, 'end');
  await page.keyboard.press('End');

  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => readHiddenWidth(page)).toBeLessThanOrEqual(1);
  }
});
