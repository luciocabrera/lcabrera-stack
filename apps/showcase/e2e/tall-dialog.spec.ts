import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';
import { openOrderForm } from './order-form';

const LONG_TEXT = Array.from(
  { length: 60 },
  (_, index) => `Sentence ${String(index + 1)} of a long question.`,
).join(' ');

const openDiscardQuestion = async (page: Page, description?: string) => {
  const form = await openOrderForm(page);

  await form.getByRole('tab', { name: 'Pricing' }).click();
  await form.getByLabel('Shipping Cost *').fill('45.5');

  const question = page.locator('dialog dialog');
  if (description !== undefined) {
    await question.locator('p').evaluate((element, text) => {
      element.textContent = text;
    }, description);
  }

  await form.getByRole('button', { name: 'Cancel' }).first().click();
  await expect(question).toBeVisible();

  return question;
};

const scrollTopOf = (locator: Locator) =>
  locator.evaluate((element) => element.scrollTop);

it.describe('a question taller than a phone window', () => {
  it.use({ viewport: { height: 664, width: 390 } });

  it('opens with its title and both buttons in view', async ({ page }) => {
    const question = await openDiscardQuestion(page, LONG_TEXT);
    const frame = await boxOf(question, 'the question');
    const title = await boxOf(question.getByRole('heading'), 'the title');

    expect(title.y).toBeGreaterThanOrEqual(frame.y);
    expect(title.y + title.height).toBeLessThan(frame.y + 80);

    const buttons = await question.getByRole('button').all();
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      const box = await boxOf(button, 'a button');

      expect(box.y).toBeGreaterThanOrEqual(frame.y);
      expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
    }
  });

  it('scrolls only its body, by wheel and by keyboard', async ({ page }) => {
    const question = await openDiscardQuestion(page, LONG_TEXT);
    const body = question.getByRole('group');
    const title = question.getByRole('heading');
    const before = await boxOf(title, 'the title');

    await body.hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => scrollTopOf(body)).toBeGreaterThan(0);

    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(body).toBeFocused();
    await page.keyboard.press('End');
    await expect
      .poll(() =>
        body.evaluate(
          (element) =>
            element.scrollHeight - element.clientHeight - element.scrollTop,
        ),
      )
      .toBeLessThan(2);

    expect(await boxOf(title, 'the title')).toStrictEqual(before);
    expect(await scrollTopOf(question)).toBe(0);
  });

  it('adds no tab stop to a question that fits', async ({ page }) => {
    const question = await openDiscardQuestion(page);

    await expect(question.getByRole('heading')).toBeInViewport({ ratio: 1 });
    await expect(question.getByRole('group')).toHaveCount(0);
  });
});
