import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';
import { randomBytes } from 'node:crypto';

const NONCE_HEADER = 'x-csp-nonce';

const servePagesUnderPolicy = async (page: Page) => {
  const violations: string[] = [];

  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text());
    }
  });

  await page.route('**/*', async (route) => {
    const request = route.request();

    if (request.resourceType() !== 'document') {
      await route.continue();
      return;
    }

    const nonce = randomBytes(16).toString('base64');
    const response = await route.fetch({
      headers: { ...request.headers(), [NONCE_HEADER]: nonce },
    });
    await route.fulfill({
      headers: {
        ...response.headers(),
        'content-security-policy': `script-src 'self' 'nonce-${nonce}'`,
      },
      response,
    });
  });

  return violations;
};

const expectHydrated = async (page: Page) => {
  await expect
    .poll(() =>
      page.evaluate(() => Reflect.has(globalThis, '__reactRouterDataRouter')),
    )
    .toBe(true);
};

it('hydrates a page and navigates in the browser under a nonce policy', async ({
  page,
}) => {
  const violations = await servePagesUnderPolicy(page);
  const documents: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'document') documents.push(request.url());
  });

  await page.goto('/');
  await expectHydrated(page);
  await page.getByRole('link', { name: 'Settings' }).first().click();
  await expect(page).toHaveURL(/\/settings$/u);

  expect(documents).toHaveLength(1);
  expect(violations).toEqual([]);
});

for (const path of [
  '/nowhere',
  '/evals/runs/54000000-0000-4000-8000-00000000ffff',
]) {
  it(`hydrates the error page at ${path} under a nonce policy`, async ({
    page,
  }) => {
    const violations = await servePagesUnderPolicy(page);

    const response = await page.goto(path);
    await expectHydrated(page);

    expect(response?.status()).toBe(404);
    expect(violations).toEqual([]);
  });
}
