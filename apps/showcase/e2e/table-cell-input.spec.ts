import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const INPUT = 'input[aria-label="Description of line 1"]';

const FORMS = [
  { display: 'table-row', name: 'the table', width: 1440 },
  { display: 'flex', name: 'a card', width: 390 },
] as const;

for (const { display, name, width } of FORMS) {
  it(`keeps the caret while typing in the middle of a text in ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 900, width });
    await page.goto('/');
    await waitForHydration(page, INPUT);

    const input = page.locator(INPUT);
    await expect(page.locator('tr', { has: input })).toHaveCSS(
      'display',
      display,
    );

    await input.fill('aaaabbbb');
    await input.evaluate((element: HTMLInputElement) => {
      element.setSelectionRange(4, 4);
    });
    await page.keyboard.type('123');

    await expect(input).toHaveValue('aaaa123bbbb');
    expect(
      await input.evaluate(
        (element: HTMLInputElement) => element.selectionStart,
      ),
    ).toBe(7);
  });
}
