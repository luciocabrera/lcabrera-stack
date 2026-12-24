import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';

const VIEWPORTS = [
  { height: 900, width: 1440 },
  { height: 844, width: 390 },
];

const DEPTH = 3000;
const LINK_ID = 'deep-content-link';
const TARGET_ID = 'deep-content-target';
const OVERFLOW_ID = 'shell-overflow-control';
const WHEEL_STEP = 600;

const scrollAreaOf = (page: Page) => page.getByRole('main').locator('..');

const outsideBoxesOf = (region: Locator) =>
  region.evaluate((area) =>
    [...(area.parentElement?.querySelectorAll('*') ?? [])]
      .filter((element) => !area.contains(element))
      .map((element) => element.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0)
      .map(
        (box) =>
          `${String(box.x)},${String(box.y)},${String(box.width)},${String(box.height)}`,
      ),
  );

const plantDeepContent = (page: Page) =>
  page.getByRole('main').evaluate(
    (main, { depth, linkId, targetId }) => {
      if (document.getElementById(targetId) !== null) {
        return;
      }

      const block = document.createElement('div');
      const link = document.createElement('a');
      const spacer = document.createElement('div');
      const hidden = document.createElement('span');
      const target = document.createElement('h2');

      block.style.flex = 'none';
      link.id = linkId;
      link.href = `#${targetId}`;
      link.textContent = 'Jump to the deep target';
      spacer.style.height = `${String(depth)}px`;
      hidden.textContent = 'Visually hidden label';
      Object.assign(hidden.style, {
        clipPath: 'inset(50%)',
        height: '1px',
        overflow: 'hidden',
        position: 'absolute',
        whiteSpace: 'nowrap',
        width: '1px',
      });
      target.id = targetId;
      target.textContent = 'Deep target';
      block.append(link, spacer, hidden, target);
      main.prepend(block);
    },
    { depth: DEPTH, linkId: LINK_ID, targetId: TARGET_ID },
  );

const plantShellOverflow = (region: Locator) =>
  region.evaluate(
    (area, { depth, overflowId }) => {
      if (document.getElementById(overflowId) !== null) {
        return;
      }

      const block = document.createElement('div');
      const control = document.createElement('button');

      Object.assign(block.style, {
        display: 'flex',
        flex: 'none',
        flexDirection: 'column',
        height: `${String(depth)}px`,
        justifyContent: 'flex-end',
        width: '0',
      });
      control.id = overflowId;
      control.type = 'button';
      control.textContent = 'Control past the shell';
      block.append(control);
      area.parentElement?.parentElement?.append(block);
    },
    { depth: DEPTH, overflowId: OVERFLOW_ID },
  );

const openDeepShell = async (page: Page) => {
  await page.goto('/settings');
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.has(globalThis, '__reactRouterDataRouter')),
    )
    .toBe(true);
  await expect(async () => {
    await plantDeepContent(page);
    await expect(page.locator(`#${TARGET_ID}`)).toBeAttached({
      timeout: 1000,
    });
  }).toPass();
};

const documentOf = (page: Page) =>
  page.evaluate(() => ({
    scrollHeight: globalThis.document.scrollingElement?.scrollHeight,
    scrollTop: globalThis.document.scrollingElement?.scrollTop,
    viewportHeight: globalThis.innerHeight,
  }));

const documentScrollTopOf = async (page: Page) => {
  const { scrollTop } = await documentOf(page);

  return scrollTop;
};

const scrollStateOf = (region: Locator) =>
  region.evaluate((element) => ({
    max: element.scrollHeight - element.clientHeight,
    top: element.scrollTop,
  }));

const scrollTopOf = async (region: Locator) => {
  const { top } = await scrollStateOf(region);

  return top;
};

const topOf = async (locator: Locator, label: string) => {
  const { y } = await boxOf(locator, label);

  return y;
};

const settleFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        globalThis.requestAnimationFrame(() => {
          globalThis.requestAnimationFrame(() => {
            resolve();
          });
        });
      }),
  );

const wheelOver = async (page: Page, region: Locator, steps: number) => {
  const box = await boxOf(region, 'scroll area');

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

  for (let step = 0; step < steps; step += 1) {
    await page.mouse.wheel(0, WHEEL_STEP);
  }
};

for (const viewport of VIEWPORTS) {
  it.describe(`app shell at ${String(viewport.width)}px`, () => {
    it.use({ viewport });

    it('keeps the document as tall as the viewport with an absolutely positioned element deep in the content', async ({
      page,
    }) => {
      await openDeepShell(page);

      const area = await scrollStateOf(scrollAreaOf(page));
      const documentState = await documentOf(page);

      expect(area.max).toBeGreaterThan(DEPTH - viewport.height);
      expect(documentState.viewportHeight).toBe(viewport.height);
      expect(documentState.scrollHeight).toBe(documentState.viewportHeight);
      await expect(page.locator(`#${TARGET_ID}`)).toBeAttached();
    });

    it('scrolls past the end of the content without moving anything outside the scroll area', async ({
      page,
    }) => {
      await openDeepShell(page);

      const region = scrollAreaOf(page);
      const regionBefore = await boxOf(region, 'scroll area');
      const outsideBefore = await outsideBoxesOf(region);
      const { max } = await scrollStateOf(region);

      await wheelOver(page, region, Math.ceil(max / WHEEL_STEP) + 1);
      await expect.poll(() => scrollTopOf(region)).toBe(max);
      await wheelOver(page, region, 5);
      await settleFrames(page);

      expect(await documentScrollTopOf(page)).toBe(0);
      expect(await boxOf(region, 'scroll area')).toEqual(regionBefore);
      expect(outsideBefore.length).toBeGreaterThan(0);
      expect(await outsideBoxesOf(region)).toEqual(outsideBefore);
      await expect(page.locator(`#${TARGET_ID}`)).toBeAttached();
    });

    it('scrolls an in-page anchor link to its target inside the scroll area', async ({
      page,
    }) => {
      await openDeepShell(page);

      const region = scrollAreaOf(page);
      const regionBefore = await boxOf(region, 'scroll area');
      const target = page.locator(`#${TARGET_ID}`);

      await expect(target).not.toBeInViewport();
      await page.locator(`#${LINK_ID}`).click();

      await expect(page).toHaveURL(new RegExp(`#${TARGET_ID}$`, 'u'));
      await expect(target).toBeInViewport();
      await expect
        .poll(() => topOf(target, 'target'))
        .toBeCloseTo(regionBefore.y, 0);
      expect(await scrollTopOf(region)).toBeGreaterThan(0);
      expect(await documentScrollTopOf(page)).toBe(0);
      expect(await boxOf(region, 'scroll area')).toEqual(regionBefore);
    });

    it('keeps the shell in place when a control that overflows it outside the scroll area takes focus', async ({
      page,
    }) => {
      await openDeepShell(page);

      const region = scrollAreaOf(page);
      const regionBefore = await boxOf(region, 'scroll area');
      const control = page.locator(`#${OVERFLOW_ID}`);

      await expect(async () => {
        await plantShellOverflow(region);
        await control.focus({ timeout: 1000 });
        await expect(control).toBeFocused({ timeout: 1000 });
      }).toPass();
      await settleFrames(page);

      expect(await documentScrollTopOf(page)).toBe(0);
      expect(await boxOf(region, 'scroll area')).toEqual(regionBefore);
    });
  });
}
