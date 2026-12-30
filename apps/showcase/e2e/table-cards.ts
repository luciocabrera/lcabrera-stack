import type { Locator, Page } from '@playwright/test';

import { expect } from '@playwright/test';

import { waitForHydration } from './hydration';

type OpenArgs = { readonly page: Page; readonly width?: number };

export const openTableCards = async ({ page, width = 1440 }: OpenArgs) => {
  await page.setViewportSize({ height: 900, width });
  await page.goto('/');
  await waitForHydration(page, '[data-testid="table-cards-sort"] select');
};

export const tableOf = (page: Page, name: string) =>
  page.getByRole('table', { exact: true, name });

export const boxOf = (table: Locator) => table.locator('..');

const VIEW_NAMES = {
  Adaptive: /^Adaptive/u,
  Cards: /^Cards/u,
  Table: /^Table/u,
} as const;

type PickArgs = {
  readonly table: Locator;
  readonly view: 'Adaptive' | 'Cards' | 'Table';
};

export const settingsOf = (table: Locator) =>
  boxOf(table).locator('..').getByRole('button', { name: 'Table settings' });

export const optionOf = ({ table, view }: PickArgs) =>
  table.page().getByRole('radio', { name: VIEW_NAMES[view] });

export const pick = async ({ table, view }: PickArgs) => {
  await settingsOf(table).click();
  await optionOf({ table, view })
    .locator('..')
    .getByText(view, { exact: true })
    .click();
  await expect(optionOf({ table, view })).toBeChecked();
  await table.page().keyboard.press('Escape');
  await expect(optionOf({ table, view })).toHaveCount(0);
};

export const pickInSettings = async ({ table, view }: PickArgs) => {
  await settingsOf(table).click();
  await optionOf({ table, view }).click();
  await table
    .page()
    .getByRole('button', { exact: true, name: 'Accept' })
    .click();
  await expect(optionOf({ table, view })).toHaveCount(0);
};
