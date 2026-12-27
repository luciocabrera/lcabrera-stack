import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { boxOf } from './grid';
import { waitForHydration } from './hydration';

const VIEWPORTS = [
  { height: 844, width: 390 },
  { height: 844, width: 1280 },
] as const;

const consentOf = (page: Page) =>
  page.getByRole('checkbox', { name: 'I accept the privacy policy' });

const submitOf = (page: Page) =>
  page.getByRole('button', { name: 'Send suggestion' });

for (const viewport of VIEWPORTS) {
  it.describe(
    `a form whose footer is not pinned, at ${String(viewport.width)}x${String(viewport.height)}`,
    () => {
      it.use({ viewport });

      it('shows no button before the required checkbox at its end', async ({
        page,
      }) => {
        await page.goto('/swatches/suggest');
        await waitForHydration(page, 'form');

        const consent = await boxOf(consentOf(page), 'the checkbox');
        const submit = await boxOf(submitOf(page), 'the submit button');

        expect(consent.y).toBeGreaterThan(viewport.height);
        expect(submit.y).toBeGreaterThanOrEqual(consent.y + consent.height);
        await expect(submitOf(page)).not.toBeInViewport();

        await consentOf(page).click();
        await expect(consentOf(page)).toBeChecked();
      });
    },
  );
}
