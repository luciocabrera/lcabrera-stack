import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

const NESTED_CONTROLS = 'nav [role="button"] :is(a, button)';

const openCollapsed = async (page: Page) => {
  await page.goto('/swatches');
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('nav a') ?? {}).some((key) =>
      key.startsWith('__reactProps'),
    ),
  );
  await page.getByRole('button', { name: 'Collapse navigation' }).click();
  await expect(
    page.getByRole('button', { name: 'Expand navigation' }),
  ).toBeVisible();
};

const linkOf = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { exact: true, name });

it('stops once on each link of the collapsed navigation, and opens it with Enter', async ({
  page,
}) => {
  await openCollapsed(page);
  await expect(page.locator(NESTED_CONTROLS)).toHaveCount(0);

  await linkOf(page, 'Home').focus();
  await page.keyboard.press('Tab');
  await expect(linkOf(page, 'Settings')).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/settings$/u);
});

it('shows the name of a focused link, and hides it with Escape', async ({
  page,
}) => {
  await openCollapsed(page);

  const tooltip = page.getByRole('tooltip').filter({ hasText: 'Settings' });

  await linkOf(page, 'Home').focus();
  await page.keyboard.press('Tab');
  await expect(tooltip).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await expect(linkOf(page, 'Settings')).toBeFocused();
});
