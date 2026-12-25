import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

type RunningAnimation = {
  readonly duration: number;
  readonly pseudoElement: string;
};

const SHARED = '::view-transition-group(swatch-cobalt)';
const PAGE = '::view-transition-new(root)';
const OTHER_ITEM = '::view-transition-group(swatch-amber)';
const HEADER = '::view-transition-new(swatches-header)';

const recordPageChanges = async (page: Page) => {
  const changes: (readonly RunningAnimation[])[] = [];

  await page.exposeFunction(
    'recordPageChange',
    (animations: readonly RunningAnimation[]) => {
      changes.push(animations);
    },
  );
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    const report = Reflect.get(globalThis, 'recordPageChange');

    const record = async (transition: ViewTransition) => {
      await transition.ready;
      const animations = document.getAnimations().flatMap(({ effect }) => {
        const pseudoElement =
          effect instanceof KeyframeEffect ? effect.pseudoElement : undefined;

        return pseudoElement?.startsWith('::view-transition') === true
          ? [
              {
                duration: Number(effect?.getComputedTiming().duration),
                pseudoElement,
              },
            ]
          : [];
      });

      await report(animations);
    };

    document.startViewTransition = (update) => {
      const transition = start(update);
      void record(transition);

      return transition;
    };
  });

  return changes;
};

type DurationsOfArgs = {
  readonly changes: readonly (readonly RunningAnimation[])[];
  readonly index: number;
};

const durationsOf = async ({ changes, index }: DurationsOfArgs) => {
  await expect.poll(() => changes.length).toBe(index + 1);

  return new Map(
    changes[index]?.map(({ duration, pseudoElement }) => [
      pseudoElement,
      duration,
    ]),
  );
};

const waitForHydration = (page: Page) =>
  page.waitForFunction(() =>
    Object.keys(document.querySelector('[data-testid]') ?? {}).some((key) =>
      key.startsWith('__reactFiber'),
    ),
  );

const openSwatches = async (page: Page) => {
  await page.goto('/swatches');
  await waitForHydration(page);
};

const nameOf = (page: Page) =>
  page
    .getByTestId('swatch-cobalt')
    .evaluate((swatch) => getComputedStyle(swatch).viewTransitionName);

it.describe('with motion allowed', () => {
  it.use({ contextOptions: { reducedMotion: 'no-preference' } });

  it('grows the opened item into its page, and back', async ({ page }) => {
    const changes = await recordPageChanges(page);
    await openSwatches(page);
    await page.getByRole('link', { name: 'Cobalt' }).click();

    const opening = await durationsOf({ changes, index: 0 });
    expect(opening.get(SHARED)).toBe(480);
    expect(opening.get(PAGE)).toBe(250);
    expect(opening.has(OTHER_ITEM)).toBe(false);
    expect(opening.has(HEADER)).toBe(false);

    await expect(page).toHaveURL(/\/swatches\/cobalt$/u);
    await page.goBack();
    const goingBack = await durationsOf({ changes, index: 1 });
    expect(goingBack.get(SHARED)).toBe(480);

    await page.getByRole('link', { name: 'Cobalt' }).click();
    await durationsOf({ changes, index: 2 });
    await page.getByRole('link', { name: 'All swatches' }).click();
    const returning = await durationsOf({ changes, index: 3 });
    expect(returning.get(SHARED)).toBe(480);
    await expect.poll(() => nameOf(page)).toBe('none');
  });

  it('names nothing when the item opens in a new tab', async ({
    context,
    page,
  }) => {
    const changes = await recordPageChanges(page);
    await openSwatches(page);
    const opened = context.waitForEvent('page');
    await page
      .getByRole('link', { name: 'Cobalt' })
      .click({ modifiers: ['ControlOrMeta'] });
    await opened;

    expect(await nameOf(page)).toBe('none');
    expect(changes).toEqual([]);
  });

  it('changes page at once without view transitions', async ({ page }) => {
    await page.addInitScript(() => {
      Reflect.deleteProperty(Document.prototype, 'startViewTransition');
    });
    await openSwatches(page);
    await page.getByRole('link', { name: 'Cobalt' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Cobalt' }),
    ).toBeVisible();
  });
});

it.describe('with reduced motion', () => {
  it.use({ contextOptions: { reducedMotion: 'reduce' } });

  it('changes page with no running animation', async ({ page }) => {
    const changes = await recordPageChanges(page);
    await openSwatches(page);
    await page.getByRole('link', { name: 'Cobalt' }).click();

    const durations = await durationsOf({ changes, index: 0 });
    expect(
      durations
        .values()
        .filter((duration) => duration > 0)
        .toArray(),
    ).toEqual([]);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Cobalt' }),
    ).toBeVisible();
  });
});
