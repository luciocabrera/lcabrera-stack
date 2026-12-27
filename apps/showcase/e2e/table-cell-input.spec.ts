import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const INPUT = 'input[aria-label="Description of line 1"]';

it('keeps the caret while typing in the middle of a text in a table cell', async ({
  page,
}) => {
  await page.goto('/');
  await waitForHydration(page, INPUT);

  const input = page.locator(INPUT);
  await input.fill('aaaabbbb');
  await input.evaluate((element: HTMLInputElement) => {
    element.setSelectionRange(4, 4);
  });
  await page.keyboard.type('123');

  await expect(input).toHaveValue('aaaa123bbbb');
  expect(
    await input.evaluate((element: HTMLInputElement) => element.selectionStart),
  ).toBe(7);
});
