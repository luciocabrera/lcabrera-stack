import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { waitForHydration } from './hydration';

const openLogin = async (page: Page) => {
  const posts: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url());
  });

  await page.goto('/login');
  await waitForHydration(page, 'form');

  return posts;
};

const signIn = async (
  page: Page,
  values: { readonly email: string; readonly password: string },
) => {
  await page.getByLabel('Email').fill(values.email);
  await page.getByLabel('Password').fill(values.password);
  await page.getByRole('button', { name: 'Sign In' }).click();
};

it('posts a valid sign-in to the server once and shows its answer', async ({
  page,
}) => {
  const posts = await openLogin(page);

  await signIn(page, {
    email: 'nobody@example.com',
    password: 'not-a-real-password',
  });

  await expect(page.getByText('Invalid email or password.')).toBeVisible();
  await expect(page.getByText('body stream already read')).toHaveCount(0);
  expect(posts).toHaveLength(1);
});

it('shows the field errors of an invalid sign-in and posts nothing', async ({
  page,
}) => {
  const posts = await openLogin(page);

  await signIn(page, { email: 'not-an-email', password: 'short' });

  await expect(page.getByLabel('Email')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(page.getByLabel('Password')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  expect(posts).toEqual([]);
});
