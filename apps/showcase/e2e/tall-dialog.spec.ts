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

type SetTextArgs = {
  readonly locator: Locator;
  readonly text: string;
};

const setText = ({ locator, text }: SetTextArgs) =>
  locator.evaluate((element, value) => {
    element.textContent = value;
  }, text);

const isCut = (locator: Locator) =>
  locator.evaluate((element) => element.scrollWidth > element.clientWidth);

const scrollTopOf = (locator: Locator) =>
  locator.evaluate((element) => element.scrollTop);

for (const width of [320, 390]) {
  it.describe(`a question in a window ${String(width)}px wide`, () => {
    it.use({ viewport: { height: 664, width } });

    it('shows long labels whole, in the order of the tab key', async ({
      page,
    }) => {
      const question = await openDiscardQuestion(page);
      const labels = question.getByTestId('action-buttons').locator('span');
      const [first, second] = await labels.all();

      if (!first || !second) throw new Error('The question has two buttons');

      await setText({ locator: first, text: 'Descartar todos los cambios' });
      await setText({ locator: second, text: 'Seguir editando el pedido' });

      expect(await isCut(first)).toBe(false);
      expect(await isCut(second)).toBe(false);

      const upper = await boxOf(first, 'the first label');
      const lower = await boxOf(second, 'the second label');

      expect(lower.y).toBeGreaterThan(upper.y);
    });

    it('breaks a label longer than the whole row into lines', async ({
      page,
    }) => {
      const question = await openDiscardQuestion(page);
      const row = question.getByTestId('action-buttons');
      const label = row.locator('span').first();
      const before = await boxOf(label, 'the label');

      await setText({
        locator: label,
        text: 'Descartar todos los cambios de este pedido y volver a la lista',
      });

      expect(await isCut(label)).toBe(false);
      expect(await isCut(row)).toBe(false);

      const after = await boxOf(label, 'the label');

      expect(after.height).toBeGreaterThan(before.height);
    });

    it('keeps short labels side by side, each as wide', async ({ page }) => {
      const question = await openDiscardQuestion(page);
      const labels = question.getByTestId('action-buttons').locator('span');
      const [first, second] = await labels.all();

      if (!first || !second) throw new Error('The question has two buttons');

      await setText({ locator: first, text: 'Yes' });
      await setText({ locator: second, text: 'Cancel' });

      const left = await boxOf(first, 'the first label');
      const right = await boxOf(second, 'the second label');

      expect(right.y).toBeCloseTo(left.y, 0);
      expect(right.width).toBeCloseTo(left.width, 0);
    });
  });
}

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
