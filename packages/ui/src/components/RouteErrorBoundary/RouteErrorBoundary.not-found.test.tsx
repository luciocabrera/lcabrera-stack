// @vitest-environment jsdom

import type { ComponentType } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub, data, useRouteError } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { RouteErrorBoundary } from './RouteErrorBoundary.component';

type RenderThrownArgs = {
  readonly ErrorBoundary: ComponentType;
  readonly thrown: unknown;
};

const Loaded = () => <p>Loaded</p>;

const DefaultBoundary = () => (
  <RouteErrorBoundary
    defaultMessage='The page failed'
    error={useRouteError()}
  />
);

const CustomBoundary = () => (
  <RouteErrorBoundary
    defaultMessage='The page failed'
    error={useRouteError()}
    notFoundIllustration={<svg data-testid='missing-page' />}
  />
);

const HiddenBoundary = () => (
  <RouteErrorBoundary
    defaultMessage='The page failed'
    error={useRouteError()}
    notFoundIllustration={null}
  />
);

const renderThrown = async ({ ErrorBoundary, thrown }: RenderThrownArgs) => {
  const Stub = createRoutesStub([
    {
      Component: Loaded,
      ErrorBoundary,
      loader: () => {
        throw thrown;
      },
      path: '/',
    },
  ]);

  const view = render(<Stub />);
  await screen.findByText('The page failed');

  return view;
};

const brokenConnection = () =>
  screen.queryByRole('img', { name: /data fetch error/i });

const missingPage = () => screen.queryByTestId('missing-page');

const nonNotFoundErrors = [
  { name: 'a 500 response', thrown: data(null, { status: 500 }) },
  { name: 'a 403 response', thrown: data(null, { status: 403 }) },
  { name: 'a thrown Error', thrown: new Error('The page failed') },
  {
    name: 'an Error with a 404 status field',
    thrown: Object.assign(new Error('The page failed'), { status: 404 }),
  },
  { name: 'a thrown string', thrown: 'boom' },
];

afterEach(cleanup);

describe('RouteErrorBoundary not-found illustration', () => {
  it('shows the given illustration in place of the default for a 404 response', async () => {
    await renderThrown({
      ErrorBoundary: CustomBoundary,
      thrown: data(null, { status: 404 }),
    });

    expect(missingPage()).not.toBeNull();
    expect(brokenConnection()).toBeNull();
  });

  it('shows no illustration for a 404 response when the option is null', async () => {
    const { container } = await renderThrown({
      ErrorBoundary: HiddenBoundary,
      thrown: data(null, { status: 404 }),
    });

    expect(container.querySelector('svg[role="img"]')).toBeNull();
    expect(brokenConnection()).toBeNull();
  });

  it.each([
    { name: 'a 404 response', thrown: data(null, { status: 404 }) },
    ...nonNotFoundErrors,
  ])(
    'shows the broken-connection illustration for $name without the option',
    async ({ thrown }) => {
      await renderThrown({ ErrorBoundary: DefaultBoundary, thrown });

      expect(brokenConnection()).not.toBeNull();
    },
  );

  it.each(nonNotFoundErrors)(
    'ignores the not-found illustration for $name',
    async ({ thrown }) => {
      await renderThrown({
        ErrorBoundary: CustomBoundary,
        thrown,
      });

      expect(brokenConnection()).not.toBeNull();
      expect(missingPage()).toBeNull();
    },
  );

  it.each(nonNotFoundErrors)(
    'keeps the broken-connection illustration for $name when the option is null',
    async ({ thrown }) => {
      await renderThrown({ ErrorBoundary: HiddenBoundary, thrown });

      expect(brokenConnection()).not.toBeNull();
    },
  );
});
