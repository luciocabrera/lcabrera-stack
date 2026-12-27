import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openGrid, openSettings, selectTab } from './grid';
import { addColumn, addColumnIn, chooseOperator, filterItem } from './settings';

type ExpectControlsArgs = {
  readonly count?: number;
  readonly fontSize: string;
};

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

const readControls = (controls: Locator) =>
  controls.evaluateAll((elements) =>
    elements.map((element) => {
      const { font, fontSize, paddingBottom, paddingTop } =
        getComputedStyle(element);
      const context = document.createElement('canvas').getContext('2d');

      if (context === null) throw new Error('no canvas to measure text on');

      context.font = font;
      const { fontBoundingBoxAscent, fontBoundingBoxDescent } =
        context.measureText('Åg');
      const padding =
        element.tagName === 'INPUT'
          ? 0
          : Number(paddingTop.replace('px', '')) +
            Number(paddingBottom.replace('px', ''));

      return {
        fontSize,
        isCut:
          fontBoundingBoxAscent + fontBoundingBoxDescent >
          element.clientHeight - padding,
      };
    }),
  );

const expectControls = async (
  controls: Locator,
  { count = 1, fontSize }: ExpectControlsArgs,
) => {
  await expect
    .poll(() => readControls(controls))
    .toStrictEqual(
      Array.from({ length: count }, () => ({ fontSize, isCut: false })),
    );
};

const textControlsOf = (item: Locator) =>
  item.locator(TEXT_CONTROLS).filter({ visible: true });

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

    it('has its size in every field of a form, and fits', async ({ page }) => {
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
            await expectControls(dialog.getByLabel(label), {
              fontSize: sizes.field,
            });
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
      await expectControls(textControlsOf(text), { fontSize: sizes.field });

      const range = filterItem(page, 'quantity');
      await addColumn(page, 'Quantity');
      await chooseOperator(range, 'Between');
      await expectControls(textControlsOf(range), {
        count: 2,
        fontSize: sizes.field,
      });
      await expectInside(range);

      const dates = filterItem(page, 'order_date');
      await addColumn(page, 'Order Date');
      await chooseOperator(dates, 'Between');
      await expectControls(textControlsOf(dates), {
        count: 2,
        fontSize: sizes.field,
      });
      await expectInside(dates);

      const search = filterItem(page, 'order_status');
      await addColumn(page, 'Status');
      await expectControls(textControlsOf(search), { fontSize: sizes.field });
    });

    it('has its size in the period select of a group key, and fits', async ({
      page,
    }) => {
      await openGrid(page);
      await openSettings(page);
      await selectTab(page, 'Grouping');
      await addColumnIn(page, 'Add Group Key', 'Order Date');

      await expectControls(page.getByLabel('Order Date grouping granularity'), {
        fontSize: sizes.period,
      });
    });

    it('has its size in a sized native select, and fits', async ({ page }) => {
      await page.setViewportSize({ height: 800, width: 1100 });
      await page.goto('/swatches');

      await expectControls(
        page.getByRole('combobox', { exact: true, name: 'Theme' }),
        { fontSize: sizes.field },
      );
    });
  });
}
