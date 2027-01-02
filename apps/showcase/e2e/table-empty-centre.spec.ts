/**
 * What only a browser can say about the message of an empty static table: where it stands in a box its columns do not fit in.
 */
import type { Locator } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, openTableCards, tableOf } from './table-cards';

const readPlace = (table: Locator) =>
  boxOf(table).evaluate((box) => {
    const { left } = box.getBoundingClientRect();
    const start = left + box.clientLeft;
    const parts = [
      ...box.querySelectorAll(':scope [data-empty-state] > div > *'),
    ].map((part) => part.getBoundingClientRect());

    return {
      hidden: box.scrollWidth - box.clientWidth,
      isInside: parts.every(
        (part) => part.left >= start && part.right <= start + box.clientWidth,
      ),
      offCentre: Math.max(
        ...parts.map((part) =>
          Math.abs((part.left + part.right) / 2 - start - box.clientWidth / 2),
        ),
      ),
      parts: parts.length,
    };
  });

const readHidden = async (table: Locator) => {
  const { hidden } = await readPlace(table);

  return hidden;
};

const expectCentred = async (table: Locator) => {
  const place = await readPlace(table);

  expect(place.parts).toBe(3);
  expect(place.isInside).toBe(true);
  expect(place.offCentre).toBeLessThan(1);
};

const scrollToEnd = (table: Locator) =>
  boxOf(table).evaluate((box) => {
    box.scrollLeft = box.scrollWidth;

    return box.scrollLeft;
  });

it('keeps the message in the middle of a narrow window', async ({ page }) => {
  await openTableCards({ page, width: 390 });
  const table = tableOf(page, 'Overdue borrowers');

  expect(await readHidden(table)).toBeGreaterThan(100);
  await expectCentred(table);

  expect(await scrollToEnd(table)).toBeGreaterThan(100);
  await expectCentred(table);
});

it('keeps the message in the middle when a column is made too wide', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Overdue borrowers');

  expect(await readHidden(table)).toBe(0);
  await expectCentred(table);

  await table.getByRole('separator', { name: 'Resize Name column' }).focus();
  for (let press = 0; press < 12; press += 1) {
    await page.keyboard.press('Shift+ArrowRight');
  }

  await expect.poll(() => readHidden(table)).toBeGreaterThan(100);
  await expectCentred(table);

  expect(await scrollToEnd(table)).toBeGreaterThan(100);
  await expectCentred(table);
});
