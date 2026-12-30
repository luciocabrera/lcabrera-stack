import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import {
  clickMenuAction,
  openColumnMenu,
  openGrid,
  openSettings,
  selectTab,
  visiblePanel,
} from './grid';

it.describe.configure({ timeout: 180_000 });

it.use({
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  viewport: { height: 640, width: 1280 },
});

const TABLE_TABS = ['General', 'Columns', 'Filters', 'Sorting', 'Display'];

const GROUPING_TABS = ['Group Keys', 'Aggregates', 'Advanced'];

const COLUMN_TABS = ['General', 'Pinning', 'Filter', 'Sorting', 'Details'];

const readEdges = async (page: Page) => {
  const button = await page
    .getByRole('button', { exact: true, name: 'Accept' })
    .boundingBox();
  const other = await page
    .getByRole('button', { exact: true, name: 'Cancel' })
    .boundingBox();

  if (button === null || other === null) {
    throw new Error('the panel has no footer');
  }

  const footer = {
    left: Math.min(button.x, other.x),
    right: Math.max(button.x + button.width, other.x + other.width),
  };

  return visiblePanel(page)
    .last()
    .evaluate((panel, ends) => {
      const boxes = [...panel.querySelectorAll('*')]
        .map((element) => element.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.height > 0);

      return {
        left: Math.abs(Math.min(...boxes.map((box) => box.left)) - ends.left),
        right: Math.abs(
          Math.max(...boxes.map((box) => box.right)) - ends.right,
        ),
      };
    }, footer);
};

const expectLinedUp = async (page: Page, tab: string) => {
  await expect(async () => {
    const { left, right } = await readEdges(page);

    expect(left, `${tab}, left`).toBeLessThanOrEqual(1);
    expect(right, `${tab}, right`).toBeLessThanOrEqual(1);
  }).toPass({ timeout: 10_000 });
};

it('lines up every tab of the table settings with the buttons under it', async ({
  page,
}) => {
  await openGrid(page);
  await openSettings(page);

  for (const tab of TABLE_TABS) {
    await selectTab(page, tab);
    await expectLinedUp(page, tab);
  }

  await selectTab(page, 'Grouping');

  for (const tab of GROUPING_TABS) {
    await selectTab(page, tab);
    await expectLinedUp(page, tab);
  }
});

it('lines up every tab of the column settings with the buttons under it', async ({
  page,
}) => {
  await openGrid(page);
  await openColumnMenu(page, 'Status');
  await clickMenuAction(page, 'Manage Column');

  for (const tab of COLUMN_TABS) {
    await selectTab(page, tab);
    await expectLinedUp(page, tab);
  }
});

const readHiddenEnd = (page: Page, name = 'Grouping') =>
  page.getByRole('tab', { exact: true, name }).evaluate((tab) => {
    const viewport = tab.closest('[role="tablist"]')?.parentElement;

    return (
      tab.getBoundingClientRect().right -
      (viewport?.getBoundingClientRect().right ?? 0)
    );
  });

const readContent = (page: Page) =>
  visiblePanel(page)
    .last()
    .evaluate((panel) => {
      const { paddingLeft, paddingRight } = getComputedStyle(panel);
      const { left, right } = panel.getBoundingClientRect();
      const area = panel.parentElement;

      return {
        hasBar: (area?.scrollHeight ?? 0) > (area?.clientHeight ?? 0),
        left: left + Number(paddingLeft.replace('px', '')),
        right: right - Number(paddingRight.replace('px', '')),
      };
    });

for (const bar of ['thin', 'auto']) {
  it(`keeps the content in place when a scroll bar appears, ${bar}`, async ({
    page,
  }) => {
    await openGrid(page);
    await page.addStyleTag({
      content: `* { scrollbar-width: ${bar} !important; }`,
    });
    await openSettings(page);
    await selectTab(page, 'Grouping');

    for (const tab of GROUPING_TABS) {
      await selectTab(page, tab);
      await page.setViewportSize({ height: 1000, width: 1280 });
      await expect
        .poll(() => readContent(page))
        .toMatchObject({ hasBar: false });
      const without = await readContent(page);

      await page.setViewportSize({ height: 520, width: 1280 });
      await expect
        .poll(() => readContent(page))
        .toMatchObject({ hasBar: true });

      expect(await readContent(page)).toEqual({ ...without, hasBar: true });
    }
  });
}

it('shows the whole tab it scrolls to, beside the arrow', async ({ page }) => {
  await openGrid(page);
  await openSettings(page);
  await selectTab(page, 'Grouping');
  await expect.poll(() => readHiddenEnd(page)).toBeLessThan(1);

  await selectTab(page, 'General');
  await page.keyboard.press('End');
  await expect.poll(() => readHiddenEnd(page, 'Display')).toBeLessThan(1);
  await page.keyboard.press('ArrowLeft');
  await expect(
    page.getByRole('tab', { exact: true, name: 'Grouping' }),
  ).toBeFocused();
  await expect.poll(() => readHiddenEnd(page)).toBeLessThan(1);

  await selectTab(page, 'General');
  for (const name of ['Columns', 'Filters', 'Sorting', 'Grouping']) {
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { exact: true, name })).toBeFocused();
  }
  await expect.poll(() => readHiddenEnd(page)).toBeLessThan(1);
});

it('opens on the last tab with that tab in view', async ({ page }) => {
  await openGrid(page);
  await openSettings(page);
  await selectTab(page, 'Display');
  await page.getByRole('button', { exact: true, name: 'Cancel' }).click();
  await expect(page.getByRole('tab', { name: 'Display' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Table settings' }).click();

  await expect(
    page.getByRole('tab', { exact: true, name: 'Display' }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => readHiddenEnd(page, 'Display')).toBeLessThan(1);
});
