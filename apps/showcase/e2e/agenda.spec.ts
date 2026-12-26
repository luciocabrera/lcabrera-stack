/**
 * Where an agenda's event details land is decided by the browser's anchor
 * positioning, which no test DOM implements, so only a real browser can say
 * whether the card opened beside its block or somewhere else on the page.
 */

import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';

type Box = Awaited<ReturnType<typeof boxOf>>;

type MeasureArgs = {
  readonly block: Locator;
  readonly page: Page;
};

type OpenAgendaArgs = {
  readonly page: Page;
  readonly view: (typeof VIEWS)[number]['view'];
};

type OpenArgs = {
  readonly name: RegExp;
  readonly page: Page;
};

type PlacementArgs = {
  readonly block: Box;
  readonly details: Box;
};

type ViewportArgs = {
  readonly details: Box;
  readonly page: Page;
};

const GAP = 8;

const FIRST = /^Haircut, Ana/u;

const VIEWS = [
  { edge: /^Beard trim, Bart/u, view: 'day' },
  { edge: /^Sunday shave, Bart/u, view: 'week' },
] as const;

const isNear = (from: number, to: number) =>
  to - from >= -1 && to - from <= GAP;

const placementOf = ({ block, details }: PlacementArgs) => {
  const blockEnd = block.x + block.width;
  const blockBottom = block.y + block.height;
  const detailsEnd = details.x + details.width;
  const detailsBottom = details.y + details.height;
  const isLevel = isNear(block.y, details.y);
  const isAligned = isNear(block.x, details.x);

  if (isLevel && isNear(blockEnd, details.x)) {
    return 'after';
  }

  if (isLevel && isNear(detailsEnd, block.x)) {
    return 'before';
  }

  if (isAligned && isNear(blockBottom, details.y)) {
    return 'below';
  }

  return isAligned && isNear(detailsBottom, block.y) ? 'above' : 'apart';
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

const openAgenda = async ({ page, view }: OpenAgendaArgs) => {
  await page.goto(`/agenda?view=${view}`);

  const first = page.getByRole('button', { name: FIRST });

  await expect(async () => {
    await first.click();
    await expect(detailsOf(page)).toBeVisible({ timeout: 1000 });
  }).toPass();

  return first;
};

const openAtEdge = async ({ name, page }: OpenArgs) => {
  const block = page.getByRole('button', { name });

  await page.keyboard.press('Escape');
  await expect(detailsOf(page)).toBeHidden();
  await block.evaluate((element) => {
    element.scrollIntoView({ block: 'end', inline: 'end' });
  });
  await block.click();
  await expect(detailsOf(page)).toBeVisible();

  return block;
};

for (const { edge, view } of VIEWS) {
  it(`opens the details beside the selected block in the ${view} view and moves them to the next one`, async ({
    page,
  }) => {
    const first = await openAgenda({ page, view });

    await expect
      .poll(() => measure({ block: first, page }))
      .toEqual({ isInViewport: true, placement: 'after' });

    const next = page.getByRole('button', { name: /^Colour, Cleo/u });

    await next.click();

    await expect(detailsOf(page)).toHaveText('Colour');
    await expect
      .poll(() => measure({ block: next, page }))
      .toEqual({ isInViewport: true, placement: 'after' });
  });

  it(`keeps the details of a block at the right edge of the ${view} view inside the viewport`, async ({
    page,
  }) => {
    await openAgenda({ page, view });

    const block = await openAtEdge({ name: edge, page });

    await expect
      .poll(() => measure({ block, page }))
      .toEqual({ isInViewport: true, placement: 'before' });
  });

  it(`keeps the details of a block at the bottom of the ${view} view inside the viewport`, async ({
    page,
  }) => {
    await openAgenda({ page, view });

    const block = await openAtEdge({ name: /^Last cut, Ana/u, page });

    await expect
      .poll(() => measure({ block, page }))
      .toEqual({ isInViewport: true, placement: 'above' });
  });
}
