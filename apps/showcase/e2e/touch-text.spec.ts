import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openGrid, openSettings, selectTab } from './grid';
import { addColumn, addColumnIn, chooseOperator, filterItem } from './settings';

const TEXT_CONTROLS =
  'input:not([type="hidden"], [type="radio"], [type="checkbox"], [type="file"]), textarea, select';

const POINTERS = [
  {
    isCoarse: false,
    name: 'a fine pointer',
    sizes: { field: '14px', period: '12px' },
    use: {},
  },
  {
    isCoarse: true,
    name: 'a coarse pointer',
    sizes: { field: '16px', period: '16px' },
    use: {
      hasTouch: true,
      isMobile: true,
      viewport: { height: 700, width: 320 },
    },
  },
] as const;

const FORM_TABS = [
  { labels: ['Order Date *'], name: 'Order' },
  {
    labels: ['Customer Name *', 'Email *', 'Rating', 'Customer Since *'],
    name: 'Customer',
  },
  { labels: ['Shipping Cost *'], name: 'Pricing' },
  { labels: ['Order Notes', 'Internal Notes'], name: 'Notes & Audit' },
] as const;

const fontSizeOf = (control: Locator) =>
  control.evaluate((element) => getComputedStyle(element).fontSize);

const readControls = (scope: Locator) =>
  scope.locator(TEXT_CONTROLS).evaluateAll((elements) =>
    elements
      .filter((element) => element.checkVisibility())
      .map((element) => ({
        fontSize: getComputedStyle(element).fontSize,
        isCut: element.scrollHeight > element.clientHeight,
      })),
  );

const expectControls = async (
  scope: Locator,
  args: {
    readonly count: number;
    readonly fontSize: string;
  },
) => {
  await expect
    .poll(() => readControls(scope))
    .toStrictEqual(
      Array.from({ length: args.count }, () => ({
        fontSize: args.fontSize,
        isCut: false,
      })),
    );
};

const expectInside = async (item: Locator) => {
  expect(
    await item.evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(0);
};

const openForm = async (page: Page) => {
  await page.goto('/enterprise-orders/edit/1');

  return page.getByRole('dialog');
};

for (const { isCoarse, name, sizes, use } of POINTERS) {
  it.describe(`the text of a control with ${name}`, () => {
    it.use(use);

    it('has its size in every field of a form', async ({ page }) => {
      const dialog = await openForm(page);

      expect(
        await page.evaluate(
          () => globalThis.matchMedia('(pointer: coarse)').matches,
        ),
      ).toBe(isCoarse);

      for (const { labels, name: tabName } of FORM_TABS) {
        const tab = dialog.getByRole('tab', { exact: true, name: tabName });

        await expect(async () => {
          await tab.click();
          await expect(tab).toHaveAttribute('aria-selected', 'true', {
            timeout: 1000,
          });
        }).toPass();

        for (const label of labels) {
          await it.step(label, async () => {
            expect(await fontSizeOf(dialog.getByLabel(label))).toBe(
              sizes.field,
            );
          });
        }
      }
    });

    it('has its size in every filter of a table, and fits', async ({
      page,
    }) => {
      await openGrid(page);
      await openSettings(page);
      await selectTab(page, 'Filters');

      const text = filterItem(page, 'order_number');
      await addColumn(page, 'Order #');
      await expectControls(text, { count: 1, fontSize: sizes.field });

      const range = filterItem(page, 'quantity');
      await addColumn(page, 'Quantity');
      await chooseOperator(range, 'Between');
      await expectControls(range, { count: 2, fontSize: sizes.field });
      await expectInside(range);

      const dates = filterItem(page, 'order_date');
      await addColumn(page, 'Order Date');
      await chooseOperator(dates, 'Between');
      await expectControls(dates, { count: 2, fontSize: sizes.field });
      await expectInside(dates);

      const search = filterItem(page, 'order_status');
      await addColumn(page, 'Status');
      await expectControls(search, { count: 1, fontSize: sizes.field });
    });

    it('has its size in the period select of a group key', async ({ page }) => {
      await openGrid(page);
      await openSettings(page);
      await selectTab(page, 'Grouping');
      await addColumnIn(page, 'Add Group Key', 'Order Date');

      expect(
        await fontSizeOf(page.getByLabel('Order Date grouping granularity')),
      ).toBe(sizes.period);
    });

    it('has its size in a sized native select', async ({ page }) => {
      await page.goto('/swatches');

      expect(
        await fontSizeOf(
          page.getByRole('combobox', {
            exact: true,
            includeHidden: true,
            name: 'Theme',
          }),
        ),
      ).toBe(sizes.field);
    });
  });
}
