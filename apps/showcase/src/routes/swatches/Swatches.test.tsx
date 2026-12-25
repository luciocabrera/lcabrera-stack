// @vitest-environment jsdom

import { NotificationProvider } from '@lcabrera/ui/contexts/NotificationContext';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import * as list from './root';
import * as detail from './swatch-detail/root';

const Stub = createRoutesStub([
  { Component: list.default, path: '/swatches' },
  {
    Component: detail.default,
    ErrorBoundary: detail.ErrorBoundary,
    HydrateFallback: () => null,
    loader: detail.loader,
    path: '/swatches/:swatchId',
  },
]);

const renderAt = (path: string) =>
  render(
    <NotificationProvider>
      <Stub initialEntries={[path]} />
    </NotificationProvider>,
  );

const nameOf = (testId: string) =>
  screen.getByTestId(testId).style.getPropertyValue('--x-viewTransitionName');

afterEach(cleanup);

describe('the swatches routes', () => {
  it('names no swatch while the page is not changing', async () => {
    renderAt('/swatches');

    await screen.findByRole('link', { name: 'Cobalt' });
    expect(nameOf('swatch-cobalt')).toBe('');
  });

  it('opens a swatch on a page that names it', async () => {
    renderAt('/swatches');

    fireEvent.click(await screen.findByRole('link', { name: 'Cobalt' }));

    await screen.findByRole('heading', { level: 1, name: 'Cobalt' });
    expect(nameOf('swatch-cobalt')).toBe('swatch-cobalt');
  });

  it('answers an unknown swatch with the error boundary', async () => {
    renderAt('/swatches/plaid');

    expect(
      await screen.findByText('There is no swatch at this address.'),
    ).toBeDefined();
  });

  it('titles both pages', () => {
    expect(list.meta()).toContainEqual({ title: 'Swatches - Data Dashboard' });
    expect(detail.meta()).toContainEqual({ title: 'Swatch - Data Dashboard' });
  });
});
