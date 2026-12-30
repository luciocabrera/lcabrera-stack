import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const openPanel = async (page: Page) => {
  await page.goto('/');
  await waitForHydration(page, 'main');
  await page.getByRole('button', { name: 'Open Right Panel' }).click();

  const panel = page.getByRole('dialog', { name: 'Information' });

  await expect(panel).toBeVisible();

  return {
    body: panel.getByTestId('side-panel-body'),
    confirm: panel.getByRole('button', { name: 'Confirm' }),
  };
};

/** Makes the content of the open panel longer or short again, without a new child of the body. */
const setLines = (body: Locator, count: number) =>
  body.evaluate((element, lines) => {
    const last = element.lastElementChild;

    if (last === null) throw new Error('The panel body is empty.');

    last.replaceChildren(
      ...Array.from({ length: lines }, (_, index) => {
        const line = document.createElement('p');

        line.textContent = `Line ${String(index + 1)}`;

        return line;
      }),
    );
  }, count);

const topOf = (body: Locator) => body.evaluate((element) => element.scrollTop);

const spaceBelow = (body: Locator) =>
  body.evaluate(
    (element) =>
      element.scrollHeight - element.clientHeight - element.scrollTop,
  );

it('scrolls a long panel body with the keyboard alone', async ({ page }) => {
  const { body, confirm } = await openPanel(page);

  await expect(body).not.toHaveAttribute('tabindex');
  await setLines(body, 80);

  const region = page.getByRole('group', { name: 'Information' });

  await expect(region).toHaveAttribute('tabindex', '0');
  await confirm.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(region).toBeFocused();

  await page.keyboard.press('PageDown');
  await expect.poll(() => topOf(body)).toBeGreaterThan(100);
  await page.keyboard.press('End');
  await expect.poll(() => spaceBelow(body)).toBeLessThan(2);
  await page.keyboard.press('Home');
  await expect.poll(() => topOf(body)).toBe(0);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => topOf(body)).toBeGreaterThan(0);
});

it('has no extra tab stop once the panel body fits again', async ({ page }) => {
  const { body, confirm } = await openPanel(page);

  await setLines(body, 80);
  await expect(body).toHaveAttribute('tabindex', '0');
  await body.focus();
  await setLines(body, 1);
  await expect(body).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(confirm).toBeFocused();
  await expect(body).not.toHaveAttribute('tabindex');
});
