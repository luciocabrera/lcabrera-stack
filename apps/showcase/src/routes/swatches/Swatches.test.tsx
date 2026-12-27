// @vitest-environment jsdom

import { NotificationProvider } from '@lcabrera/ui/contexts/NotificationContext';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import * as list from './root';
import * as suggest from './suggest-swatch/root';
import * as detail from './swatch-detail/root';

const Stub = createRoutesStub([
  {
    action: suggest.action,
    Component: suggest.default,
    HydrateFallback: () => null,
    path: '/swatches/suggest',
  },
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
  it('links every swatch to its page', async () => {
    renderAt('/swatches');

    const links = await screen.findAllByRole('link');
    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Amber', '/swatches/amber'],
      ['Cobalt', '/swatches/cobalt'],
      ['Moss', '/swatches/moss'],
      ['Suggest a swatch', '/swatches/suggest'],
    ]);
  });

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

  it('asks for the consent, then thanks for the suggestion', async () => {
    renderAt('/swatches/suggest');

    const name = await screen.findByLabelText('Name of the swatch *');
    fireEvent.change(name, { target: { value: 'Coral' } });
    fireEvent.change(screen.getByLabelText('Email *'), {
      target: { value: 'reader@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send suggestion' }));

    expect(
      await screen.findByText(
        'Accept the privacy policy to send the suggestion',
      ),
    ).toBeDefined();

    fireEvent.click(
      screen.getByRole('checkbox', { name: /^I accept the privacy policy/u }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send suggestion' }));

    expect(
      await screen.findByText('Thank you. The suggestion was sent.'),
    ).toBeDefined();
    expect(suggest.meta()[0]).toEqual({
      title: 'Suggest a swatch - Data Dashboard',
    });
  });

  it('titles and describes the list, and titles a swatch', () => {
    expect(list.meta()).toEqual([
      { title: 'Swatches - Data Dashboard' },
      {
        content: 'A list whose items grow into the page they open',
        name: 'description',
      },
    ]);
    expect(detail.meta()).toEqual([{ title: 'Swatch - Data Dashboard' }]);
  });
});
