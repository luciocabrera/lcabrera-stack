import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

type FieldStep = {
  readonly fill: (control: Locator) => Promise<void>;
  readonly find: (dialog: Locator) => Locator;
  readonly name: string;
};

const VIEWPORTS = [
  { height: 700, width: 390 },
  { height: 900, width: 1440 },
];

const ORDER_TAB: readonly FieldStep[] = [
  {
    fill: (control) => control.fill('2026-01-15'),
    find: (dialog) => dialog.getByLabel('Order Date *'),
    name: 'date',
  },
  {
    fill: async (control) => {
      await control.press('Enter');
      await control.page().keyboard.type('Shipped');
      await control.page().keyboard.press('Enter');
    },
    find: (dialog) => dialog.getByRole('button', { name: 'Status *' }),
    name: 'select',
  },
  {
    fill: (control) => control.press('Space'),
    find: (dialog) =>
      dialog
        .getByRole('radiogroup', { name: 'Priority *' })
        .getByRole('radio')
        .first(),
    name: 'radio',
  },
];

const CUSTOMER_TAB: readonly FieldStep[] = [
  {
    fill: (control) => control.fill('Ada Lovelace'),
    find: (dialog) => dialog.getByLabel('Customer Name *'),
    name: 'text',
  },
  {
    fill: (control) => control.fill('ada@example.com'),
    find: (dialog) => dialog.getByLabel('Email *'),
    name: 'email',
  },
];

const openForm = async (page: Page, path = '/enterprise-orders/new') => {
  await page.goto(path);
  const dialog = page.getByRole('dialog');
  const notes = dialog.getByRole('tab', { name: 'Notes & Audit' });

  await expect(async () => {
    await notes.click();
    await expect(notes).toHaveAttribute('aria-selected', 'true', {
      timeout: 1000,
    });
  }).toPass();

  return dialog;
};

const submit = async (dialog: Locator) => {
  await dialog.locator('button[type="submit"]').click();
};

const expectReached = async (control: Locator) => {
  await expect(control).toBeFocused();
  await expect(control).toBeInViewport({ ratio: 1 });
};

for (const viewport of VIEWPORTS) {
  it.describe(`at ${String(viewport.width)}px`, () => {
    it.use({ viewport });

    it('a failed submit opens the tab of the first invalid field, whatever its type', async ({
      page,
    }) => {
      const dialog = await openForm(page);

      for (const { fill, find, name } of [...ORDER_TAB, ...CUSTOMER_TAB]) {
        await it.step(name, async () => {
          const control = find(dialog);
          await submit(dialog);
          await expectReached(control);
          await fill(control);
        });
      }
    });

    it('a failed submit scrolls back to a field far above', async ({
      page,
    }) => {
      const dialog = await openForm(page);

      for (const { fill, find } of ORDER_TAB) {
        await submit(dialog);
        await fill(find(dialog));
      }

      await dialog.getByRole('tab', { name: 'Customer' }).click();
      const rating = dialog.getByLabel('Rating');
      await rating.fill('4');
      await rating.scrollIntoViewIfNeeded();
      await submit(dialog);

      const name = dialog.getByLabel('Customer Name *');
      await expectReached(name);
      await expect(
        dialog.getByText('Customer Name is required.'),
      ).toBeInViewport({ ratio: 1 });

      await rating.focus();
      await rating.press('5');
      await expect(rating).toBeFocused();
    });

    it('an error the action returns moves the focus once', async ({ page }) => {
      const dialog = await openForm(page, '/enterprise-orders/edit/1');
      const quantity = dialog.getByLabel('Quantity *');

      await dialog.getByRole('tab', { name: 'Order' }).click();
      await dialog.getByLabel('Order Date *').fill('2026-01-15');
      await dialog.getByRole('tab', { name: 'Customer' }).click();
      await dialog.getByLabel('Customer Since *').fill('2020-01-15');
      await dialog.getByRole('tab', { name: 'Product' }).click();
      await quantity.fill('1.5');
      await dialog.getByRole('tab', { name: 'Notes & Audit' }).click();
      await submit(dialog);

      await expectReached(quantity);
      await expect(quantity).toHaveAccessibleDescription(
        'Quantity must be a whole number.',
      );

      const subcategory = dialog.getByLabel('Subcategory *');
      await subcategory.focus();
      await page.keyboard.type('abc');
      await expect(subcategory).toBeFocused();
      await expect(subcategory).toHaveValue(/abc/);
    });
  });
}
