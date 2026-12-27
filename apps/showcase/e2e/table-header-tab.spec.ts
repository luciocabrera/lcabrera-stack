import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { grid, openGrid, scrollContainer } from './grid';
import { waitForHydration } from './hydration';

const readFocus = (page: Page) =>
  page
    .locator('body, :focus')
    .last()
    .evaluate((element) => ({
      isCell: element.getAttribute('role') === 'gridcell',
      isInHeader: element.closest('thead') !== null,
      rowIndex: element.closest('tr')?.getAttribute('aria-rowindex'),
    }));

const focusLastHeaderButton = (page: Page) =>
  grid(page).locator('thead button:not([tabindex="-1"])').last().focus();

it('Tab enters the grid at its first header button, and goes from the last one to the rows', async ({
  page,
}) => {
  await openGrid(page);
  await waitForHydration(page, 'table tbody');

  await expect(async () => {
    await page.keyboard.press('Tab');
    const { isCell, isInHeader } = await readFocus(page);

    expect(isCell || isInHeader).toBe(true);
  }).toPass({ intervals: [0] });

  await expect(
    grid(page).locator('thead button:not([tabindex="-1"])').first(),
  ).toBeFocused();

  await focusLastHeaderButton(page);
  await page.keyboard.press('Tab');
  await expect
    .poll(() => readFocus(page))
    .toMatchObject({
      isCell: true,
      rowIndex: '2',
    });

  await page.keyboard.press('Shift+Tab');
  expect(await readFocus(page)).toMatchObject({ isInHeader: true });
});

it('Tab from the header returns to the row it left, after that row has scrolled away', async ({
  page,
}) => {
  await openGrid(page);
  await waitForHydration(page, 'table tbody');
  await focusLastHeaderButton(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => readFocus(page)).toMatchObject({ rowIndex: '4' });

  await focusLastHeaderButton(page);
  await scrollContainer(page).evaluate((element) => {
    element.scrollTop = 1200;
  });
  await expect(grid(page).locator('tr[aria-rowindex="4"]')).toHaveCount(0);

  await page.keyboard.press('Tab');
  await expect
    .poll(() => readFocus(page))
    .toMatchObject({
      isCell: true,
      rowIndex: '4',
    });
});

it('a click on the first cell stays there, though focus was left on another row', async ({
  page,
}) => {
  await openGrid(page);
  await waitForHydration(page, 'table tbody');
  await focusLastHeaderButton(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => readFocus(page)).toMatchObject({ rowIndex: '3' });
  await focusLastHeaderButton(page);

  await grid(page)
    .locator('tr[aria-rowindex="2"] [role="gridcell"]')
    .first()
    .click({ position: { x: 2, y: 2 } });

  await expect
    .poll(() => readFocus(page))
    .toMatchObject({ isCell: true, rowIndex: '2' });
});
