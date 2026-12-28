import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { EDIT_ORDER_PATH, openOrderForm } from './order-form';

const isUnloadAskedAbout = async (page: Page) =>
  page.evaluate(async () => {
    const unload = new globalThis.Event('beforeunload', { cancelable: true });
    globalThis.dispatchEvent(unload);
    await new Promise((resolve) => {
      globalThis.setTimeout(resolve, 50);
    });

    return unload.defaultPrevented;
  });

const editOrder = async (page: Page) => {
  const form = await openOrderForm(page);
  const text = form.getByRole('textbox').first();
  await text.fill('Something not saved');
  await expect.poll(async () => isUnloadAskedAbout(page)).toBe(true);

  return {
    question: page.getByRole('dialog', { name: 'Discard changes?' }),
    text,
  };
};

it('asks before Escape closes a form with unsaved changes, however often it is pressed', async ({
  page,
}) => {
  const { question, text } = await editOrder(page);

  for (const attempt of ['first', 'second', 'third']) {
    await expect(async () => {
      await page.keyboard.press('Escape');
      await expect(question).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.keyboard.press('Escape');
    await expect(question).toBeHidden();
    await expect(text).toHaveValue('Something not saved');
    await expect(text, `after the ${attempt} question`).toBeVisible();
  }

  await page.keyboard.press('Escape');
  await question.getByRole('button', { name: 'Discard Changes' }).click();
  await expect(page).toHaveURL(/\/enterprise-orders$/u);
});

it('keeps the form and its text while Escape is pressed fast', async ({
  page,
}) => {
  const { question, text } = await editOrder(page);

  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(question).toBeVisible({ timeout: 1000 });
  }).toPass();

  const presses = Array.from({ length: 30 }, () => 'Escape');

  for (const key of presses) {
    await page.keyboard.press(key);
  }

  await expect(text).toBeVisible();
  await expect(text).toHaveValue('Something not saved');
});

it('has the browser ask before a reload loses unsaved changes', async ({
  page,
}) => {
  const { text } = await editOrder(page);
  const asked = page.waitForEvent('dialog');
  const reload = page.evaluate(() => {
    globalThis.location.reload();
  });
  const dialog = await asked;

  expect(dialog.type()).toBe('beforeunload');

  await dialog.dismiss();
  await reload;
  expect(new URL(page.url()).pathname).toBe(EDIT_ORDER_PATH);
  await expect(text).toHaveValue('Something not saved');
});
