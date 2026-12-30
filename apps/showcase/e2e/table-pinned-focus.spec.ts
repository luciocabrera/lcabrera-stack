import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  clickMenuAction,
  firstBodyCell,
  openColumnMenu,
  openGrid,
  scrollHorizontally,
} from './grid';
import { boxOf, openTableCards, pick, tableOf } from './table-cards';

const BACK = Array.from({ length: 6 }, () => 'Shift+Tab');

const FORWARD = Array.from({ length: 6 }, () => 'Tab');

const HIDDEN_WIDTH = 20;

type ScrollArgs = { readonly box: Locator; readonly field: Locator };

const readHiddenWidthOf = (locator: Locator) =>
  locator.evaluate((control) => {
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

const readHiddenWidth = (page: Page) =>
  readHiddenWidthOf(page.locator('body, :focus').last());

const waitForFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        globalThis.requestAnimationFrame(() => {
          globalThis.requestAnimationFrame(() => {
            globalThis.requestAnimationFrame(resolve);
          });
        });
      }),
  );

const openPinnedRepairs = async (page: Page) => {
  await openTableCards({ page, width: 560 });

  const table = tableOf(page, 'Repairs');
  const box = boxOf(table);

  await pick({ table, view: 'Table' });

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

  return { box, table };
};

const readScrollLeft = (box: Locator) =>
  box.evaluate(({ scrollLeft }) => scrollLeft);

const scrollPartlyUnderPin = async ({ box, field }: ScrollArgs) => {
  const fieldBox = await field.boundingBox();
  const pinBox = await box
    .locator('thead [data-pin-side="right"]')
    .boundingBox();

  if (fieldBox === null || pinBox === null)
    throw new Error('The field or the pinned column is not drawn.');

  await box.evaluate(
    (element, distance) => {
      element.scrollLeft += distance;
    },
    Math.round(fieldBox.x + fieldBox.width - pinBox.x - HIDDEN_WIDTH),
  );

  return readScrollLeft(box);
};

it('keeps every control that takes the focus beside the pinned columns', async ({
  page,
}) => {
  const { box, table } = await openPinnedRepairs(page);

  await box.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  await table.getByRole('textbox', { name: 'Note for Oak chair' }).focus();

  for (const key of [...BACK, ...FORWARD]) {
    await page.keyboard.press(key);
    await expect.poll(() => readHiddenWidth(page)).toBeLessThanOrEqual(1);
  }
});

it('does not move the rows under the mouse', async ({ page }) => {
  const { box, table } = await openPinnedRepairs(page);
  const field = table.getByRole('textbox', { name: 'Note for Oak chair' });

  const start = await scrollPartlyUnderPin({ box, field });

  const place = await field.evaluate((element) => {
    const { left, top } = element.getBoundingClientRect();

    return { x: left + 12, y: top + 12 };
  });

  expect(await readHiddenWidthOf(field)).toBeGreaterThan(1);

  await page.mouse.move(place.x, place.y);
  await page.mouse.down();
  await expect(field).toBeFocused();
  await waitForFrames(page);
  expect(await readScrollLeft(box)).toBe(start);
  await page.mouse.up();
  await waitForFrames(page);
  expect(await readScrollLeft(box)).toBe(start);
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
