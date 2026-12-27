import type { Page } from '@playwright/test';

export const waitForHydration = (page: Page, selector: string) =>
  page.waitForFunction(
    (target) =>
      Object.keys(document.querySelector(target) ?? {}).some((key) =>
        key.startsWith('__reactProps'),
      ),
    selector,
  );
