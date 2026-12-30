import type { Locator, Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';
import { openOrderForm } from './order-form';

it.use({
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  viewport: { height: 1000, width: 1280 },
});

const TALL = 'dialog { height: 95vh !important; max-height: none !important; }';

const readArea = (area: Locator) =>
  area.evaluate((element) => {
    const inner = [...element.children]
      .map((child) => child.getBoundingClientRect())
      .filter(({ width }) => width > 0);
    const { left, right } = element.getBoundingClientRect();
    const start = Math.min(...inner.map((box) => box.left));
    const end = Math.max(...inner.map((box) => box.right));

    return {
      end,
      hasBar: element.scrollHeight > element.clientHeight,
      isCentred: Math.abs(start - left - (right - end)) <= 1,
      start,
    };
  });

const expectSteady = async (page: Page, area: Locator) => {
  await page.setViewportSize({ height: 1400, width: 1280 });
  await expect.poll(() => readArea(area)).toMatchObject({ hasBar: false });
  const without = await readArea(area);

  await page.setViewportSize({ height: 420, width: 1280 });
  await expect
    .poll(() => readArea(area))
    .toEqual({ ...without, hasBar: true, isCentred: true });
};

for (const bar of ['thin', 'auto']) {
  it.describe(`with a scroll bar of width ${bar}`, () => {
    const css = `* { scrollbar-width: ${bar} !important; }`;

    it('keeps the menu in place and centred when its bar appears', async ({
      page,
    }) => {
      await page.goto('/settings');
      await page.addStyleTag({ content: css });

      await expectSteady(page, page.getByTestId('side-panel-body').first());
    });

    it('keeps a form in place, lined up with its strip and its buttons', async ({
      page,
    }) => {
      await page.setViewportSize({ height: 1400, width: 1280 });
      const form = await openOrderForm(page);
      await page.addStyleTag({ content: `${css} ${TALL}` });
      const area = form.getByRole('tabpanel').locator('..');

      await expectSteady(page, area);

      const strip = await boxOf(form.getByRole('tablist'), 'the strip');
      const footer = await boxOf(
        form.getByRole('button', { name: 'Cancel' }),
        'the last button',
      );
      const { end, start } = await readArea(area);

      expect(Math.abs(start - strip.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(end - footer.x - footer.width)).toBeLessThanOrEqual(1);
    });
  });
}

const plantTallPanel = (openPanel: Locator) =>
  openPanel.evaluate((panel: HTMLElement) => {
    const body = panel.closest('form')?.parentElement;

    if (!body) throw new Error('the panel is not in a form');

    const space = document.createElement('div');
    space.style.cssText = 'flex: none; height: 3000px';
    panel.prepend(space);

    for (
      let element: HTMLElement | null = panel;
      element !== null && element !== body;
      element = element.parentElement
    ) {
      element.style.cssText = 'flex: none; height: auto; overflow: visible';
    }

    body.style.cssText = 'flex: none; height: 450px; overflow: auto';
  });

it('keeps the scroll position when an empty part of a tall tab is pressed', async ({
  browserName,
  page,
}) => {
  it.skip(
    browserName !== 'chromium',
    'Only Chromium pins the footer of a form (ADR-171), and the jump came from there.',
  );

  const form = await openOrderForm(page);
  const panel = form.getByRole('tabpanel');
  await plantTallPanel(panel);
  const footer = form.getByRole('button', { name: 'Cancel' });
  await expect
    .poll(() =>
      footer.evaluate((button) => {
        let element: Element | null = button;

        while (element && getComputedStyle(element).position !== 'sticky') {
          element = element.parentElement;
        }

        return element?.contains(button);
      }),
    )
    .toBe(true);

  const { x, y } = await boxOf(panel, 'the panel');
  await page.mouse.click(x + 40, y + 40);
  await expect(panel).toBeFocused();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        globalThis.requestAnimationFrame(() => {
          globalThis.requestAnimationFrame(() => {
            resolve();
          });
        });
      }),
  );

  expect(
    await panel.evaluate(
      (element) => element.closest('form')?.parentElement?.scrollTop,
    ),
  ).toBe(0);
});
