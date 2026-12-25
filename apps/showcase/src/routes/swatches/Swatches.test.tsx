// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { loader } from './swatch-detail/swatch-detail.loader';
import { SwatchDetail } from './swatch-detail/SwatchDetail.component';
import { Swatches } from './Swatches.component';

const Stub = createRoutesStub([
  { Component: Swatches, path: '/swatches' },
  {
    Component: SwatchDetail,
    ErrorBoundary: () => <p>No such swatch</p>,
    loader,
    path: '/swatches/:swatchId',
  },
]);

const nameOf = (testId: string) =>
  screen.getByTestId(testId).style.getPropertyValue('--x-viewTransitionName');

afterEach(cleanup);

describe('Swatches', () => {
  it('names no swatch while the page is not changing', async () => {
    render(<Stub initialEntries={['/swatches']} />);

    await screen.findByRole('link', { name: 'Cobalt' });
    expect(nameOf('swatch-cobalt')).toBe('');
  });

  it('opens a swatch on a page that names it', async () => {
    render(<Stub initialEntries={['/swatches']} />);

    fireEvent.click(await screen.findByRole('link', { name: 'Cobalt' }));

    await screen.findByRole('heading', { level: 1, name: 'Cobalt' });
    expect(nameOf('swatch-cobalt')).toBe('swatch-cobalt');
  });

  it('answers an unknown swatch with the error boundary', async () => {
    render(<Stub initialEntries={['/swatches/plaid']} />);

    expect(await screen.findByText('No such swatch')).toBeDefined();
  });
});
