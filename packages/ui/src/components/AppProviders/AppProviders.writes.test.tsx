// @vitest-environment jsdom

import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, it } from 'vite-plus/test';

import { readWriteStatus } from '#ui/routing/shared/writeTracker.service';

import { AppProviders } from './AppProviders.component';

it('follows the writes of the page, so a list can stay behind a panel', () => {
  const router = createMemoryRouter([
    { element: <AppProviders>Orders</AppProviders>, path: '/' },
  ]);
  const page = <RouterProvider router={router} />;
  const container = document.createElement('div');

  document.body.append(container);
  container.innerHTML = renderToString(page);

  expect(readWriteStatus()).toBe('unknown');

  render(page, { container, hydrate: true });

  expect(readWriteStatus()).toBe('settled');
});
