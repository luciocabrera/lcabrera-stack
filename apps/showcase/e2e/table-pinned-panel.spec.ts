import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { clickMenuAction, openColumnMenu, openGrid, reloadGrid } from './grid';
import { boxOf, openTableCards, settingsOf, tableOf } from './table-cards';

const FILLING = 'Loans in a box';

const AS_TALL_AS_ITS_ROWS = 'Visits';

const readBox = async (locator: Locator) => {
  const box = await locator.boundingBox();

  if (box === null) throw new Error('Something is not on the page.');

  return box;
};

const panelOf = (page: Page) =>
  page.getByRole('complementary', { exact: true, name: 'Table Settings' });

const pinSettings = async (table: Locator) => {
  await settingsOf(table).click();
  await table.page().getByRole('button', { name: 'Pin drawer' }).click();
  await expect(panelOf(table.page())).toBeVisible();
};

for (const name of [FILLING, AS_TALL_AS_ITS_ROWS])
  it(`stands a pinned panel beside the rows of ${name}, and gives the width back`, async ({
    page,
  }) => {
    await openTableCards({ page });

    const table = tableOf(page, name);
    const before = await readBox(boxOf(table));

    await pinSettings(table);

    await expect(async () => {
      await boxOf(table).scrollIntoViewIfNeeded();

      const pinned = await readBox(boxOf(table));
      const panel = await readBox(panelOf(page));

      expect(pinned.height).toBeGreaterThanOrEqual(before.height);
      expect(pinned.width).toBeGreaterThan(0);
      expect(panel.x).toBeGreaterThanOrEqual(pinned.x + pinned.width);
      expect(panel.y).toBeLessThanOrEqual(pinned.y);
      await expect(table.locator('tbody [role="row"]').first()).toBeInViewport({
        timeout: 1000,
      });
    }).toPass({ timeout: 20_000 });

    await page.getByRole('button', { name: 'Unpin drawer' }).click();
    await expect(panelOf(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Close drawer' }).click();
    await expect
      .poll(async () => {
        const { height, width } = await readBox(boxOf(table));

        return { height, width };
      })
      .toStrictEqual({ height: before.height, width: before.width });
  });

const COLUMN = 'Order #';

const ROWS_WIDTH = 320;

const PHONE = { height: 900, width: 390 };

const HOME_TABLES = [FILLING, AS_TALL_AS_ITS_ROWS].map((name) => ({
  name,
  open: async (page: Page) => {
    await openTableCards({ page });

    return tableOf(page, name);
  },
}));

const TABLES = [
  ...HOME_TABLES,
  { name: 'a virtual table', open: async (page: Page) => openGrid(page) },
];

const dialogOf = (page: Page) =>
  page.getByRole('dialog', { exact: true, name: 'Table Settings' });

const tableSettingsOf = (table: Locator) =>
  table
    .page()
    .locator('div')
    .filter({ has: table })
    .filter({
      has: table.page().getByRole('button', { name: 'Table settings' }),
    })
    .last()
    .getByRole('button', { name: 'Table settings' });

const openSettingsOf = async (table: Locator) => {
  const close = table.page().getByRole('button', { name: 'Close drawer' });

  await expect(async () => {
    if (!(await close.isVisible())) {
      await tableSettingsOf(table).click({ timeout: 2000 });
    }

    await expect(close).toBeVisible({ timeout: 2000 });
  }).toPass();
};

const leaveOneRow = (table: Locator) =>
  table
    .locator('tbody [role="row"]')
    .evaluateAll((rows: readonly HTMLElement[]) => {
      for (const row of rows.slice(1)) row.style.display = 'none';
    });

const pinOf = (page: Page) =>
  page.getByRole('button', { name: /^(?:Pin|Unpin) drawer$/u });

const closePanel = async (page: Page) => {
  const close = page.getByRole('button', { name: 'Close drawer' });

  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(close).toHaveCount(0);
};

const expectRowsBeside = async (table: Locator) => {
  await expect(async () => {
    const rows = await readBox(boxOf(table));
    const panel = await readBox(panelOf(table.page()));

    expect(rows.width).toBeGreaterThanOrEqual(ROWS_WIDTH - 2);
    expect(panel.x).toBeGreaterThanOrEqual(rows.x + rows.width);
  }).toPass({ timeout: 20_000 });
};

for (const { name, open } of TABLES) {
  it(`offers no pin on a phone and closes the panel of ${name}`, async ({
    page,
  }) => {
    const table = await open(page);
    await page.setViewportSize(PHONE);
    await openSettingsOf(table);

    await expect(dialogOf(page)).toBeVisible();
    await expect(pinOf(page)).toHaveCount(0);
    await closePanel(page);
    await expect(table).toBeVisible();
  });

  it(`takes a pin of ${name} up again only while it is wide`, async ({
    page,
  }) => {
    const table = await open(page);
    await openSettingsOf(table);
    await page.getByRole('button', { name: 'Pin drawer' }).click();
    await expectRowsBeside(table);

    await page.setViewportSize(PHONE);
    await expect(dialogOf(page)).toBeVisible();
    await closePanel(page);
    await expect(panelOf(page)).toHaveCount(0);

    await page.setViewportSize({ height: 900, width: 1440 });
    await openSettingsOf(table);
    await expectRowsBeside(table);
  });

  it(`follows the width of ${name} and not of the window`, async ({ page }) => {
    const table = await open(page);
    await page.setViewportSize({ height: 900, width: 900 });
    await openSettingsOf(table);

    await expect(dialogOf(page)).toBeVisible();
    await expect(pinOf(page)).toHaveCount(0);
  });
}

it('treats the settings of a column as it treats those of the table', async ({
  page,
}) => {
  await openGrid(page);
  await openColumnMenu(page, COLUMN);
  await clickMenuAction(page, 'Manage Column');
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await expect(
    page.getByRole('complementary', { exact: true, name: COLUMN }),
  ).toBeVisible();

  await page.setViewportSize(PHONE);
  await expect(
    page.getByRole('dialog', { exact: true, name: COLUMN }),
  ).toBeVisible();
  await expect(pinOf(page)).toHaveCount(0);
  await closePanel(page);
});

const buttonOf = (page: Page, name: string) =>
  page.getByRole('button', { exact: true, name });

it('closes the pinned settings of a table, and opens them pinned again', async ({
  page,
}) => {
  const table = await openGrid(page);
  await openSettingsOf(table);
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await page.getByRole('button', { exact: true, name: 'Cancel' }).click();
  await expect(panelOf(page)).toBeVisible();

  await page.getByRole('button', { name: 'Close drawer' }).click();
  await expect(panelOf(page)).toHaveCount(0);
  await expect(buttonOf(page, 'Table settings')).toBeFocused();

  await openSettingsOf(table);
  await expect(panelOf(page)).toBeVisible();
});

it('closes the pinned settings of a column, and opens them pinned again', async ({
  page,
}) => {
  const panel = page.getByRole('complementary', { exact: true, name: COLUMN });
  await openGrid(page);
  await openColumnMenu(page, COLUMN);
  await clickMenuAction(page, 'Manage Column');
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await page.getByRole('button', { exact: true, name: 'Cancel' }).click();
  await expect(panel).toBeVisible();

  await page.getByRole('button', { name: 'Close drawer' }).click();
  await expect(panel).toHaveCount(0);
  await expect(buttonOf(page, `${COLUMN} column actions`)).toBeFocused();

  await openColumnMenu(page, COLUMN);
  await clickMenuAction(page, 'Manage Column');
  await expect(panel).toBeVisible();
});

const OPENED_FROM = [
  {
    openerOf: (page: Page) => settingsOf(tableOf(page, AS_TALL_AS_ITS_ROWS)),
    openFrom: async (page: Page) =>
      settingsOf(tableOf(page, AS_TALL_AS_ITS_ROWS)).click(),
    openPage: async (page: Page) => openTableCards({ page }),
    panel: 'a table',
  },
  {
    openerOf: (page: Page) => buttonOf(page, `${COLUMN} column actions`),
    openFrom: async (page: Page) => {
      await openColumnMenu(page, COLUMN);
      await clickMenuAction(page, 'Manage Column');
    },
    openPage: async (page: Page) => {
      await openGrid(page);
    },
    panel: 'a column',
  },
];

const CLOSINGS = [
  { close: async (page: Page) => page.keyboard.press('Escape'), key: 'Escape' },
  ...['Close drawer', 'Accept', 'Cancel'].map((key) => ({
    close: async (page: Page) =>
      page.getByRole('button', { exact: true, name: key }).click(),
    key,
  })),
];

for (const { openerOf, openFrom, openPage, panel } of OPENED_FROM)
  for (const { close, key } of CLOSINGS)
    it(`gives the focus back when ${key} closes the settings of ${panel}, pinned in between or not`, async ({
      page,
    }) => {
      const closeButton = page.getByRole('button', { name: 'Close drawer' });
      await openPage(page);

      await openFrom(page);
      await expect(closeButton).toBeVisible();
      await close(page);
      await expect(closeButton).toHaveCount(0);
      await expect(openerOf(page)).toBeFocused();

      await openFrom(page);
      await page.getByRole('button', { name: 'Pin drawer' }).click();
      await page.getByRole('button', { name: 'Unpin drawer' }).click();
      await expect(
        page.getByRole('button', { name: 'Pin drawer' }),
      ).toBeVisible();
      await close(page);
      await expect(closeButton).toHaveCount(0);
      await expect(openerOf(page)).toBeFocused();
    });

for (const name of [FILLING, AS_TALL_AS_ITS_ROWS])
  it(`keeps the focus on a button that shows while ${name} turns into cards beside its panel`, async ({
    page,
  }) => {
    await openTableCards({ page, width: 1280 });
    const table = tableOf(page, name);
    await settingsOf(table).click();
    await page.getByRole('button', { name: 'Pin drawer' }).click();
    await expect(panelOf(page)).toBeVisible();
    await expect(settingsOf(table)).toHaveCount(0);
    await expect(buttonOf(page, 'Unpin drawer')).toBeFocused();

    await buttonOf(page, 'Close drawer').click();
    await expect(panelOf(page)).toHaveCount(0);
    await expect(settingsOf(table)).toBeFocused();

    await settingsOf(table).click();
    await expect(panelOf(page)).toBeVisible();
    await expect(buttonOf(page, 'Unpin drawer')).toBeFocused();
  });

it('moves the focus to the close button when the pin button goes', async ({
  page,
}) => {
  await openTableCards({ page });
  await settingsOf(tableOf(page, AS_TALL_AS_ITS_ROWS)).click();
  await buttonOf(page, 'Pin drawer').focus();

  await page.setViewportSize(PHONE);

  await expect(pinOf(page)).toHaveCount(0);
  await expect(buttonOf(page, 'Close drawer')).toBeFocused();
});

it('keeps a width of rows beside a panel dragged as wide as it goes', async ({
  page,
}) => {
  const table = await openGrid(page);
  await page.setViewportSize({ height: 900, width: 1300 });
  await openSettingsOf(table);
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await page
    .getByRole('separator', { name: 'Resize table settings panel' })
    .press('End');

  await expectRowsBeside(table);
});

const waitForSaved = (page: Page, choice: string) =>
  page.waitForResponse(
    (response) =>
      response.url().includes('persist-cookie') &&
      (response.request().postData() ?? '').includes(choice),
  );

it('opens a pin saved wide as an ordinary panel on a phone, and keeps it', async ({
  page,
}) => {
  const table = await openGrid(page);
  await openSettingsOf(table);
  const pinSaved = waitForSaved(page, 'Pinned');
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await pinSaved;

  await page.setViewportSize(PHONE);
  await reloadGrid(page);
  await expect(dialogOf(page)).toBeVisible();
  await expect(pinOf(page)).toHaveCount(0);
  const closeSaved = waitForSaved(page, 'isTableSettingsOpen');
  await closePanel(page);
  await closeSaved;

  await page.setViewportSize({ height: 900, width: 1440 });
  await reloadGrid(page);
  await openSettingsOf(table);
  await expectRowsBeside(table);
});

it('draws the focus ring around the table and not around its pinned panel', async ({
  page,
}) => {
  await openTableCards({ page });

  const table = tableOf(page, FILLING);
  await pinSettings(table);
  await boxOf(table).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');

  const ringed = await boxOf(table).evaluate((region) => {
    const elements: { readonly holdsPanel: boolean }[] = [];
    for (
      let element: Element | null = region;
      element !== null;
      element = element.parentElement
    ) {
      if (getComputedStyle(element).outlineStyle === 'solid') {
        elements.push({ holdsPanel: element.querySelector('aside') !== null });
      }
    }

    return elements;
  });

  expect(ringed).toStrictEqual([{ holdsPanel: false }]);
});

it('ends the border of a short table under its last row beside a pinned panel', async ({
  page,
}) => {
  await openTableCards({ page, width: 1900 });

  const table = tableOf(page, AS_TALL_AS_ITS_ROWS);
  await openSettingsOf(table);
  await page.getByRole('button', { name: 'Pin drawer' }).click();
  await expectRowsBeside(table);
  await leaveOneRow(table);

  const frame = await readBox(boxOf(table).locator('..'));
  const rows = await readBox(table);
  const panel = await readBox(panelOf(page));

  expect(panel.height).toBeGreaterThan(rows.height + 50);
  expect(frame.y + frame.height - (rows.y + rows.height)).toBeLessThan(4);
});
