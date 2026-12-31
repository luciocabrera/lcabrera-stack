/**
 * What only a browser can say about resizing a static table: the browser shares its room between the columns, so the width on screen is not the stored one.
 */
import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf, openTableCards, settingsOf, tableOf } from './table-cards';

type DragArgs = {
  readonly by: number;
  readonly handle: Locator;
  readonly page: Page;
};

const TABLES = ['Borrowers', 'Borrowers with a wide name'] as const;

const readWidths = (table: Locator) =>
  table
    .getByRole('columnheader')
    .evaluateAll((cells) =>
      cells.map((cell) => cell.getBoundingClientRect().width),
    );

const readOverflow = (table: Locator) =>
  boxOf(table).evaluate(
    ({ clientWidth, scrollWidth }) => scrollWidth - clientWidth,
  );

const handleOf = (table: Locator, name: string) =>
  table.getByRole('separator', { name: `Resize ${name} column` });

const centreOf = async (handle: Locator) => {
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();

  if (box === null) throw new Error('The handle is not on screen.');

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const drag = async ({ by, handle, page }: DragArgs) => {
  const start = await centreOf(handle);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + by, start.y, { steps: 4 });
  await expect
    .poll(async () => {
      const box = await handle.boundingBox();

      return Math.round((box?.x ?? 0) + (box?.width ?? 0) / 2 - start.x);
    })
    .toBe(by);
  await page.mouse.up();
};

type ReadFitArgs = {
  readonly column: string;
  readonly table: Locator;
};

const readFit = ({ column, table }: ReadFitArgs) =>
  table
    .getByRole('columnheader', { name: column })
    .getByTestId('table-header-label')
    .evaluate(({ clientWidth, scrollWidth }) => scrollWidth - clientWidth);

const waitForSave = (page: Page) =>
  page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('persist-cookie'),
  );

const expectWidths = async (table: Locator, expected: readonly number[]) => {
  await expect
    .poll(async () => {
      const widths = await readWidths(table);

      return widths.every(
        (width, index) => Math.abs(width - (expected[index] ?? 0)) < 0.5,
      );
    })
    .toBe(true);
};

for (const name of TABLES) {
  it(`moves the end of a column with the pointer in ${name}`, async ({
    page,
  }) => {
    await openTableCards({ page });
    const table = tableOf(page, name);
    const [person = 0, email = 0, ...rest] = await readWidths(table);
    const handle = handleOf(table, 'Email');

    expect(await readOverflow(table)).toBe(0);
    const box = await boxOf(table).boundingBox();

    await drag({ by: 1, handle, page });
    await expectWidths(table, [person, email + 1, ...rest]);
    await drag({ by: 40, handle, page });
    await expectWidths(table, [person, email + 41, ...rest]);
    expect(await readOverflow(table)).toBeGreaterThanOrEqual(40);

    const boxAfter = await boxOf(table).boundingBox();
    expect(boxAfter?.height).toBe(box?.height);

    await handle.dblclick();
    await expectWidths(table, [person, email, ...rest]);
    expect(await readOverflow(table)).toBe(0);
  });
}

it('grabs the handle of the last column beside the settings button', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Borrowers with a wide name');
  const handle = handleOf(table, 'Joined');
  const widths = await readWidths(table);
  const point = await centreOf(handle);
  const button = await settingsOf(table).boundingBox();

  expect(point.x).toBeLessThan(button?.x ?? 0);
  await drag({ by: 30, handle, page });
  await expectWidths(
    table,
    widths.map((width, index) =>
      index === widths.length - 1 ? width + 30 : width,
    ),
  );
});

it('reaches a handle with the Tab key and resizes with the arrows', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Borrowers');
  const handle = handleOf(table, 'Email');
  const [person = 0, email = 0, ...rest] = await readWidths(table);

  await table
    .getByRole('columnheader', { name: /^Email/u })
    .getByRole('button')
    .first()
    .focus();
  await page.keyboard.press('Tab');
  await expect(handle).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await expectWidths(table, [person, email + 8, ...rest]);
  await page.keyboard.press('Enter');
  await expectWidths(table, [person, email, ...rest]);
});

it('offers no pin and no hide on a fixed column that can be resized', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Borrowers with a wide name');

  await expect(handleOf(table, 'Name')).toBeVisible();
  await table
    .getByRole('columnheader', { name: /^Name/u })
    .getByRole('button')
    .last()
    .click();
  await expect(
    page.getByRole('button', { name: /ascending/iu }).last(),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /pin|hide/iu })).toHaveCount(0);
});

it('has the widths after a reload in the first page the server sends, until they are reset', async ({
  browser,
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Borrowers');
  const first = await readWidths(table);
  const resized = first.map((width, index) =>
    index === 1 ? width + 40 : width,
  );
  const saved = waitForSave(page);

  await drag({ by: 40, handle: handleOf(table, 'Email'), page });
  await saved;

  const context = await browser.newContext({
    javaScriptEnabled: false,
    storageState: await page.context().storageState(),
    viewport: page.viewportSize(),
  });
  const plainPage = await context.newPage();
  await plainPage.goto(page.url());
  await expectWidths(tableOf(plainPage, 'Borrowers'), resized);
  await context.close();

  await openTableCards({ page });
  await expectWidths(table, resized);

  const cleared = waitForSave(page);
  const menuButton = table
    .getByRole('columnheader', { name: /^Loans/u })
    .getByRole('button')
    .last();

  await menuButton.scrollIntoViewIfNeeded();
  await expect(menuButton).toBeInViewport();
  await menuButton.press('Enter');
  await page
    .getByRole('button', { name: 'Reset Column Widths' })
    .press('Enter');
  await cleared;
  await expectWidths(table, first);

  await openTableCards({ page });
  await expectWidths(table, first);
});

for (const name of TABLES) {
  it(`stops a column without a minimum of its own at its heading, in ${name}`, async ({
    page,
  }) => {
    await openTableCards({ page });
    const table = tableOf(page, name);

    for (const column of ['Loans', 'Joined']) {
      const handle = handleOf(table, column);
      const start = await centreOf(handle);

      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x - 400, start.y, { steps: 4 });
      await page.mouse.up();

      expect(await readFit({ column, table })).toBeLessThanOrEqual(0);
      const dragged = await readWidths(table);

      await handle.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Home');
      await expectWidths(table, dragged);
    }
  });
}

const readGap = (handle: Locator) =>
  handle.evaluate((element) => {
    const line = element.closest('th')?.getBoundingClientRect().right ?? 0;

    return Math.abs(line - element.getBoundingClientRect().right);
  });

it('puts the last handle on its line once the settings button is beside the columns', async ({
  page,
}) => {
  await openTableCards({ page });
  const table = tableOf(page, 'Borrowers with a wide name');
  const handle = handleOf(table, 'Joined');

  expect(await readGap(handle)).toBeGreaterThan(40);
  await drag({ by: -60, handle: handleOf(table, 'Name'), page });
  await expect.poll(() => readGap(handle)).toBeLessThanOrEqual(1.5);
  await drag({ by: 30, handle, page });
  await expect.poll(() => readGap(handle)).toBeGreaterThanOrEqual(10);
});

const readLeft = (target: Locator) =>
  target.evaluate((element) => element.getBoundingClientRect().left);

const readRight = (target: Locator) =>
  target.evaluate((element) => element.getBoundingClientRect().right);

const COVERS = [
  {
    name: 'Borrowers',
    readLimit: (table: Locator) => readRight(boxOf(table)),
  },
  {
    name: 'Borrowers with a wide name',
    readLimit: (table: Locator) => readLeft(settingsOf(table)),
  },
] as const;

for (const { name, readLimit } of COVERS) {
  it(`keeps the last edge in view while the arrows widen the column, in ${name}`, async ({
    page,
  }) => {
    await openTableCards({ page });
    const table = tableOf(page, name);
    const handle = handleOf(table, 'Joined');
    const limit = await readLimit(table);

    await handle.focus();
    for (let press = 0; press < 8; press += 1) {
      await page.keyboard.press('Shift+ArrowRight');
    }

    expect(await readOverflow(table)).toBeGreaterThan(250);
    await expect.poll(() => readRight(handle)).toBeLessThanOrEqual(limit + 1);
  });
}

it('keeps room for a sideways scroll bar only where it draws a table', async ({
  page,
}) => {
  await openTableCards({ page });
  const box = boxOf(tableOf(page, 'Borrowers with a wide name'));

  await expect(box).toHaveCSS('overflow-x', 'scroll');

  await page.setViewportSize({ height: 900, width: 390 });

  await expect(box).toHaveCSS('overflow-x', 'auto');
});
