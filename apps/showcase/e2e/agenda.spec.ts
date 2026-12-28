/**
 * Where an agenda's event details land is decided by the browser's anchor
 * positioning, and where focus goes after a click by the browser's own focus
 * rules; no test DOM implements either, so only a real browser can say whether
 * the card opened beside its block, inside the viewport, and handed focus back.
 */

import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';

type Box = Awaited<ReturnType<typeof boxOf>>;

type Corner = {
  readonly name: RegExp;
  readonly side: Side;
};

type CornerSides = Readonly<Record<Side, Side>>;

type CornerSidesArgs = {
  readonly page: Page;
  readonly sides: CornerSides;
  readonly view: View;
};

type MeasureArgs = {
  readonly block: Locator;
  readonly page: Page;
};

type OpenAgendaArgs = {
  readonly page: Page;
  readonly resources?: readonly string[];
  readonly view: View;
};

type OpenArgs = {
  readonly name: RegExp;
  readonly page: Page;
};

type OpenTallArgs = OpenAgendaArgs & {
  readonly names: readonly RegExp[];
};

type PlacementArgs = {
  readonly block: Box;
  readonly details: Box;
};

type RingsArgs = {
  readonly blocks: readonly Locator[];
  readonly isRinged: boolean;
};

type SelectArgs = {
  readonly block: Locator;
  readonly key: 'a press' | 'Enter';
};

type Side = 'left' | 'right';

type View = (typeof VIEWS)[number];

type ViewportArgs = {
  readonly details: Box;
  readonly page: Page;
};

const GAP = 8;

const TALL_CARD = {
  height: 610,
  style:
    'dialog[popover] { inline-size: 320px } dialog[popover] > * { block-size: 584px }',
  width: 320,
};

const WORDY_CARD = {
  style:
    'dialog[popover] > *::after { content: "Prefers a quiet chair, arrives ten minutes early and pays at the desk"; display: block }',
  width: 320,
};

const FIRST = /^Haircut, Ana/u;

const VIEWS = ['day', 'week'] as const;

const AS_WRITTEN: CornerSides = { left: 'left', right: 'right' };

const MIRRORED: CornerSides = { left: 'right', right: 'left' };

const CORNERS: Readonly<Record<View, readonly Corner[]>> = {
  day: [
    { name: FIRST, side: 'right' },
    { name: /^Beard trim/u, side: 'left' },
    { name: /^Last cut/u, side: 'right' },
    { name: /^Late shave/u, side: 'left' },
  ],
  week: [
    { name: FIRST, side: 'right' },
    { name: /^Sunday trim/u, side: 'left' },
    { name: /^Last cut/u, side: 'right' },
    { name: /^Sunday shave/u, side: 'left' },
  ],
};

const isNear = (from: number, to: number) =>
  to - from >= -1 && to - from <= GAP;

const isLevel = (first: number, second: number) =>
  Math.abs(first - second) <= GAP;

const bottomOf = (box: Box) => box.y + box.height;

const rightOf = (box: Box) => box.x + box.width;

const isBesideRow = ({ block, details }: PlacementArgs) =>
  isLevel(block.y, details.y) || isLevel(bottomOf(block), bottomOf(details));

const isBesideColumn = ({ block, details }: PlacementArgs) =>
  isLevel(block.x, details.x) || isLevel(rightOf(block), rightOf(details));

const sideInRow = ({ block, details }: PlacementArgs) => {
  if (isNear(rightOf(block), details.x)) return 'right';

  return isNear(rightOf(details), block.x) ? 'left' : 'apart';
};

const sideInColumn = ({ block, details }: PlacementArgs) => {
  if (isNear(bottomOf(block), details.y)) return 'below';

  return isNear(bottomOf(details), block.y) ? 'above' : 'apart';
};

const placementOf = (boxes: PlacementArgs) => {
  const inRow = isBesideRow(boxes) ? sideInRow(boxes) : 'apart';

  if (inRow !== 'apart') return inRow;

  return isBesideColumn(boxes) ? sideInColumn(boxes) : 'apart';
};

const isInViewport = ({ details, page }: ViewportArgs) => {
  const viewport = page.viewportSize();

  return (
    viewport !== null &&
    details.x >= 0 &&
    details.y >= 0 &&
    details.x + details.width <= viewport.width &&
    details.y + details.height <= viewport.height
  );
};

const detailsOf = (page: Page) => page.getByRole('dialog');

const measure = async ({ block, page }: MeasureArgs) => {
  const details = await boxOf(detailsOf(page), 'the event details');

  return {
    isInViewport: isInViewport({ details, page }),
    placement: placementOf({
      block: await boxOf(block, 'the event block'),
      details,
    }),
  };
};

const openAgenda = async ({ page, resources = [], view }: OpenAgendaArgs) => {
  const query = new URLSearchParams([
    ['view', view],
    ...resources.map((resource) => ['resource', resource]),
  ]);

  await page.goto(`/agenda?${query.toString()}`);

  const first = page.getByRole('button', { name: FIRST });

  await expect(async () => {
    await first.click();
    await expect(detailsOf(page)).toBeVisible({ timeout: 1000 });
  }).toPass();

  return first;
};

const openInCorner = async ({ name, page }: OpenArgs) => {
  const block = page.getByRole('button', { name });

  await page.keyboard.press('Escape');
  await expect(detailsOf(page)).toBeHidden();
  await block.evaluate((element) => {
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  await block.click();
  await expect(detailsOf(page)).toBeVisible();

  return block;
};

const sizeOf = async (page: Page) => {
  const { height, width } = await boxOf(detailsOf(page), 'the event details');

  return { height: Math.round(height), width: Math.round(width) };
};

const isOverflowingSideways = (page: Page) =>
  detailsOf(page).evaluate(
    (details) => details.scrollWidth > details.clientWidth,
  );

const expectTallCardInside = async ({
  names,
  page,
  resources,
  view,
}: OpenTallArgs) => {
  await openAgenda({ page, resources, view });
  await page.addStyleTag({ content: TALL_CARD.style });

  for (const name of names) {
    const block = await openInCorner({ name, page });

    await expect
      .poll(() => sizeOf(page))
      .toEqual({ height: TALL_CARD.height, width: TALL_CARD.width });
    await expect
      .poll(() => measure({ block, page }))
      .toMatchObject({ isInViewport: true });
  }
};

const dropBoxSizingReset = async (page: Page) => {
  await page.evaluate(() => {
    for (const sheet of globalThis.document.styleSheets) {
      const index = [...sheet.cssRules].findIndex(
        (rule) =>
          rule instanceof globalThis.CSSStyleRule &&
          rule.selectorText === '*' &&
          rule.style.boxSizing === 'border-box',
      );

      if (index !== -1) sheet.deleteRule(index);
    }
  });

  await expect
    .poll(() =>
      page.evaluate(
        () => globalThis.getComputedStyle(globalThis.document.body).boxSizing,
      ),
    )
    .toBe('content-box');
};

const expectTallCardScrolledInside = async (page: Page) => {
  await page.addStyleTag({ content: TALL_CARD.style });

  for (const { name } of CORNERS.day) {
    const block = await openInCorner({ name, page });

    await expect
      .poll(() => measure({ block, page }))
      .toMatchObject({ isInViewport: true });
    await expect
      .poll(() =>
        detailsOf(page).evaluate(
          (details) => details.scrollHeight > details.clientHeight,
        ),
      )
      .toBe(true);
  }
};

const expectEachCornerOn = async ({ page, sides, view }: CornerSidesArgs) => {
  const corners = CORNERS[view];

  for (const { name, side } of corners) {
    const block = await openInCorner({ name, page });

    await expect
      .poll(() => measure({ block, page }))
      .toEqual({ isInViewport: true, placement: sides[side] });
  }
};

const navigationLink = (page: Page) =>
  page
    .getByRole('navigation', { name: 'Main navigation links' })
    .getByRole('link', { name: 'Agenda' });

const expectFocusOn = async (locator: Locator) => {
  await expect
    .poll(() =>
      locator.evaluate((element) => element === document.activeElement),
    )
    .toBe(true);
};

const tooltipOf = (block: Locator) =>
  block.locator('xpath=../following-sibling::*[@role="tooltip"]');

const hoverClosedAgenda = async (page: Page) => {
  const first = await openAgenda({ page, view: 'day' });

  await page.keyboard.press('Escape');
  await expect(detailsOf(page)).toBeHidden();
  await page.mouse.move(1, 1);
  await first.blur();
  await expect(tooltipOf(first)).toBeHidden();
  await first.hover();
  await expect(tooltipOf(first)).toBeVisible();

  return first;
};

const expectOpenButUnseen = async (tooltip: Locator) => {
  await expect
    .poll(() => tooltip.evaluate((element) => element.matches(':popover-open')))
    .toBe(true);
  await expect(tooltip).toBeHidden();
};

const isShownOnceCardOpens = (tooltip: Locator) =>
  tooltip.evaluate(
    (element) =>
      new Promise<boolean>((resolve) => {
        const look = () => {
          if (globalThis.document.querySelector('dialog:popover-open')) {
            resolve(element.checkVisibility({ visibilityProperty: true }));

            return;
          }

          globalThis.requestAnimationFrame(look);
        };

        look();
      }),
  );

const selectWith = async ({ block, key }: SelectArgs) => {
  if (key === 'a press') {
    await block.click();

    return;
  }

  await block.focus();
  await block.press(key);
};

const labelOf = (block: Locator) => block.locator('span').first();

const linesOf = async (block: Locator) => {
  const { height } = await boxOf(labelOf(block), 'the label');
  const lineHeight = await block.evaluate((element) =>
    Number(globalThis.getComputedStyle(element).lineHeight.replace('px', '')),
  );

  return height / lineHeight;
};

const setLongLabel = (block: Locator) =>
  labelOf(block).evaluate((element) => {
    element.textContent = 'A long label for a narrow column '.repeat(20);
  });

const ringOf = (block: Locator) =>
  block.evaluate((element) => globalThis.getComputedStyle(element).boxShadow);

const expectRings = async ({ blocks, isRinged }: RingsArgs) => {
  for (const block of blocks) {
    const ring = expect.poll(() => ringOf(block));

    await (isRinged ? ring.toContain('inset') : ring.toBe('none'));
  }
};

for (const view of VIEWS) {
  it(`opens the details beside the selected block in the ${view} view and moves them to the next one`, async ({
    page,
  }) => {
    const first = await openAgenda({ page, view });

    await expect
      .poll(() => measure({ block: first, page }))
      .toEqual({ isInViewport: true, placement: 'right' });

    const next = page.getByRole('button', { name: /^Colour, Cleo/u });

    await next.click();

    await expect(detailsOf(page).locator('p')).toHaveText('Colour');
    await expect
      .poll(() => measure({ block: next, page }))
      .toEqual({ isInViewport: true, placement: 'right' });
  });

  it(`opens the details beside a short block in each corner of the ${view} view, inside the viewport`, async ({
    page,
  }) => {
    await openAgenda({ page, view });
    await expectEachCornerOn({ page, sides: AS_WRITTEN, view });
  });

  it(`opens the details on the mirrored side of a block in each corner of the ${view} view written right to left`, async ({
    page,
  }) => {
    await openAgenda({ page, view });
    await page.evaluate(() => {
      globalThis.document.documentElement.dir = 'rtl';
    });
    await expectEachCornerOn({ page, sides: MIRRORED, view });
  });
}

it('moves open details straight to each block selected with the keyboard', async ({
  page,
}) => {
  await openAgenda({ page, view: 'week' });

  for (const { name, side } of CORNERS.week) {
    const block = page.getByRole('button', { name });

    await selectWith({ block, key: 'Enter' });

    await expect
      .poll(() => measure({ block, page }))
      .toEqual({ isInViewport: true, placement: side });
  }
});

it('keeps the details inside the viewport when a resize leaves their block out of view, except in Firefox', async ({
  browserName,
  page,
}) => {
  await openAgenda({ page, view: 'week' });

  const block = await openInCorner({ name: /^Sunday shave/u, page });

  await page.setViewportSize({ height: 600, width: 800 });

  await expect
    .poll(() => measure({ block, page }))
    .toMatchObject({ isInViewport: browserName !== 'firefox' });
});

it.describe('in a viewport 360px wide', () => {
  it.use({ viewport: { height: 780, width: 360 } });

  for (const view of VIEWS) {
    it(`keeps the details inside the viewport for a block in each corner of the ${view} view`, async ({
      page,
    }) => {
      await openAgenda({ page, view });

      const corners = CORNERS[view];

      for (const { name } of corners) {
        const block = await openInCorner({ name, page });

        await expect
          .poll(() => measure({ block, page }))
          .toMatchObject({ isInViewport: true });
      }
    });
  }
});

it.describe('a card with more words than fit beside its block', () => {
  it.use({ viewport: { height: 844, width: 390 } });

  for (const view of VIEWS) {
    it(`keeps its full width for a block in each corner of the ${view} view`, async ({
      page,
    }) => {
      await openAgenda({ page, view });
      await page.addStyleTag({ content: WORDY_CARD.style });

      const corners = CORNERS[view];

      for (const { name } of corners) {
        const block = await openInCorner({ name, page });

        await expect
          .poll(() => sizeOf(page))
          .toMatchObject({ width: WORDY_CARD.width });
        await expect
          .poll(() => measure({ block, page }))
          .toMatchObject({ isInViewport: true });
        expect(await isOverflowingSideways(page)).toBe(false);
      }
    });
  }
});

it.describe('a card 320px wide and 610px tall', () => {
  it.describe('in a viewport 390px wide', () => {
    it.use({ viewport: { height: 844, width: 390 } });

    it('stays inside the viewport beside a block in the middle of a day with two resources', async ({
      page,
    }) => {
      await expectTallCardInside({
        names: [/^Fringe/u],
        page,
        resources: ['ana', 'cleo'],
        view: 'day',
      });
    });
  });

  it('stays inside the viewport beside a block that fills the width of a day with one resource', async ({
    page,
  }) => {
    await expectTallCardInside({
      names: [FIRST, /^Fringe/u, /^Last cut/u],
      page,
      resources: ['ana'],
      view: 'day',
    });
  });

  it('stays inside the viewport beside a block low in the last columns of the week', async ({
    page,
  }) => {
    await expectTallCardInside({
      names: [/^Sunday shave/u, /^Sunday trim/u],
      page,
      view: 'week',
    });
  });

  it.describe('in a viewport shorter than the card', () => {
    it.use({ viewport: { height: 480, width: 1440 } });

    it('stays inside the viewport and scrolls inside itself', async ({
      page,
    }) => {
      await openAgenda({ page, view: 'day' });
      await expectTallCardScrolledInside(page);
    });

    it('stays inside the viewport on a page without a box-sizing reset', async ({
      page,
    }) => {
      await openAgenda({ page, view: 'day' });
      await dropBoxSizingReset(page);
      await expectTallCardScrolledInside(page);
    });
  });
});

it.describe('closing the details', () => {
  const blankAreas = [
    {
      area: 'the page title',
      at: (page: Page) => page.getByRole('heading', { level: 1 }),
    },
    {
      area: 'a time label',
      at: (page: Page) => page.getByRole('rowheader').nth(6),
    },
    {
      area: 'a column header',
      at: (page: Page) => page.getByRole('columnheader', { name: 'Cleo' }),
    },
    {
      area: 'an empty cell',
      at: (page: Page) => page.locator('tbody td').nth(40),
    },
  ];

  for (const { area, at } of blankAreas) {
    it(`gives focus back to the block after a click on ${area}`, async ({
      page,
    }) => {
      const first = await openAgenda({ page, view: 'day' });

      await at(page).click();

      await expect(detailsOf(page)).toBeHidden();
      await expectFocusOn(first);
    });
  }

  it('gives focus back to the block after a click on a disabled button', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });

    await page.evaluate(() => {
      const button = globalThis.document.createElement('button');

      button.disabled = true;
      button.textContent = 'Unavailable';
      button.style.cssText = 'position: fixed; inset: auto 0 0 auto';
      globalThis.document.body.append(button);
    });

    const { height, width, x, y } = await boxOf(
      page.getByRole('button', { name: 'Unavailable' }),
      'the disabled button',
    );

    await page.mouse.click(x + width / 2, y + height / 2);

    await expect(detailsOf(page)).toBeHidden();
    await expectFocusOn(first);
  });

  it('leaves focus on another control a click lands on', async ({ page }) => {
    await openAgenda({ page, view: 'day' });

    const control = navigationLink(page);

    await control.click();

    await expect(detailsOf(page)).toBeHidden();
    await expectFocusOn(control);
  });

  it('closes on the close button its content holds, and gives focus back to the block', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });

    await detailsOf(page).getByRole('button', { name: 'Close' }).click();

    await expect(detailsOf(page)).toBeHidden();
    await expectFocusOn(first);
  });

  it('closes on Escape pressed on the block, and keeps focus there', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });

    await first.focus();
    await page.keyboard.press('Escape');

    await expect(detailsOf(page)).toBeHidden();
    await expectFocusOn(first);
  });

  it('closes on Escape pressed on another control, and gives focus back to the block', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });

    await navigationLink(page).focus();
    await page.keyboard.press('Escape');

    await expect(detailsOf(page)).toBeHidden();
    await expectFocusOn(first);
  });
});

it.describe('the tooltip of a block', () => {
  it('goes as the card opens, stays away while it is open, and comes back on a hover after it closes', async ({
    page,
  }) => {
    const first = await hoverClosedAgenda(page);
    const tooltip = tooltipOf(first);

    const isShown = isShownOnceCardOpens(tooltip);

    await first.click();

    expect(await isShown).toBe(false);

    await page.mouse.move(1, 1);
    await first.hover();
    await expectOpenButUnseen(tooltip);
    await expect(first).toBeVisible();
    await expect(detailsOf(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(detailsOf(page)).toBeHidden();
    await page.mouse.move(1, 1);
    await expect(tooltip).toBeHidden();
    await first.hover();
    await expect(tooltip).toBeVisible();
  });

  it('stays away when the same block is pressed again and when it takes focus', async ({
    page,
  }) => {
    const first = await hoverClosedAgenda(page);
    const tooltip = tooltipOf(first);

    await first.click();
    await first.click();
    await expect(detailsOf(page)).toBeVisible();
    await expect(tooltip).toBeHidden();

    await first.focus();
    await expectOpenButUnseen(tooltip);
    await expect(detailsOf(page)).toBeVisible();
  });
});

it.describe('an event without details', () => {
  for (const key of ['a press', 'Enter'] as const) {
    it(`opens no card on ${key}, closes the card of another event, and keeps the focus`, async ({
      page,
    }) => {
      await openAgenda({ page, view: 'day' });

      const lunch = page.getByRole('button', { name: /Lunch/u });

      await selectWith({ block: lunch, key });

      await expect(detailsOf(page)).toBeHidden();
      await expectFocusOn(lunch);

      await selectWith({ block: lunch, key });

      await expect(tooltipOf(lunch)).toBeVisible();
      await expect(detailsOf(page)).toBeHidden();
      await expectFocusOn(lunch);
    });
  }
});

it.describe('a label longer than its block is wide', () => {
  for (const view of VIEWS) {
    it(`fills the whole lines a block has room for above its times in the ${view} view`, async ({
      page,
    }) => {
      await openAgenda({ page, view });
      await page.keyboard.press('Escape');

      for (const { lines, name } of [
        { lines: 2, name: FIRST },
        { lines: 5, name: /^Blow dry/u },
      ]) {
        const block = page.getByRole('button', { name });
        const times = block.locator(':scope > span').last();

        await setLongLabel(block);

        expect(await linesOf(block)).toBeCloseTo(lines, 1);

        const blockBox = await boxOf(block, 'the block');
        const labelBox = await boxOf(labelOf(block), 'the label');
        const timesBox = await boxOf(times, 'the times');

        expect(timesBox.y).toBeGreaterThanOrEqual(bottomOf(labelBox) - 0.5);
        expect(bottomOf(timesBox)).toBeLessThanOrEqual(
          bottomOf(blockBox) + 0.5,
        );
      }
    });
  }

  it('keeps a short label on one line, with the times right below it', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });

    expect(await linesOf(first)).toBeCloseTo(1, 1);
  });
});

it.describe('two events of one group', () => {
  it('are highlighted together while either is hovered or focused, and named as parts of one', async ({
    page,
  }) => {
    const first = await openAgenda({ page, view: 'day' });
    const colour = page.getByRole('button', {
      name: /^Colour, Cleo.*part 1 of 2$/u,
    });
    const dry = page.getByRole('button', { name: /^Blow dry.*part 2 of 2$/u });
    const parts = [colour, dry];

    await page.keyboard.press('Escape');
    await expect(detailsOf(page)).toBeHidden();
    await expectRings({ blocks: [...parts, first], isRinged: false });

    await colour.hover();
    await expectRings({ blocks: parts, isRinged: true });
    await expectRings({ blocks: [first], isRinged: false });

    await first.hover();
    await expectRings({ blocks: parts, isRinged: false });

    await dry.focus();
    await expectRings({ blocks: parts, isRinged: true });

    await first.focus();
    await expectRings({ blocks: parts, isRinged: false });
  });
});

it('shows the whole text of a header renamed in place to one too long for its column', async ({
  page,
}) => {
  const label = `${'Bartholomew Featherstonehaugh '.repeat(12)}the Third`;

  await openAgenda({ page, view: 'day' });

  const header = page.getByRole('columnheader', { name: 'Cleo' });
  const headerId = await header.getAttribute('data-agenda-target');
  const renamed = page.locator(`th[data-agenda-target="${String(headerId)}"]`);

  await header.evaluate((element) => {
    element.dataset.kept = 'true';
  });
  await page.evaluate((name) => {
    const url = new globalThis.URL(globalThis.location.href);

    url.searchParams.set('label-cleo', name);
    globalThis.history.pushState(globalThis.history.state, '', url);
    globalThis.dispatchEvent(new globalThis.PopStateEvent('popstate'));
  }, label);

  await expect(renamed).toContainText('the Third');
  await expect(renamed).toHaveAttribute('data-kept', 'true');
  await renamed.hover();
  await expect(renamed.locator('[popover]')).toBeVisible();
  await expect(renamed.locator('[popover]')).toHaveText(label);
});
