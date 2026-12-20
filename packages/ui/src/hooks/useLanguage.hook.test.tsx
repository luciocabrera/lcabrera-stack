// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  createRoutesStub,
  useFetchers,
  useRouteLoaderData,
} from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { AppProviders } from '#ui/components/AppProviders';
import { action } from '#ui/routing/actions/persist-cookie.action';
import { shouldRevalidatePersistCookieAction } from '#ui/routing/actions/shouldRevalidatePersistCookieAction.util';
import { getRootLoaderData } from '#ui/routing/shared/getRootLoaderData.util';

import { useLanguage } from './useLanguage.hook';

afterEach(cleanup);

const LanguagePicker = () => {
  const { language, setLanguage } = useLanguage();
  const pageLanguage = useRouteLoaderData<string>('page');

  return (
    <button
      onClick={() => {
        setLanguage('nl');
      }}
      type='button'
    >
      {`app ${language}, page ${String(pageLanguage)}`}
    </button>
  );
};

const PendingSaves = () => (
  <output>
    {useFetchers()
      .map(({ key }) => key)
      .join(',')}
  </output>
);

const Root = () => (
  <AppProviders appId='my-app'>
    <LanguagePicker />
    <PendingSaves />
  </AppProviders>
);

const Loading = () => <p>Loading</p>;

const renderApp = () => {
  const jar = { cookie: '' };
  const readRootData = () =>
    getRootLoaderData({
      appId: 'my-app',
      defaultLanguage: 'es',
      languages: ['es', 'nl'],
      request: new Request('https://example.test/', {
        headers: { Cookie: jar.cookie },
      }),
    });
  const Stub = createRoutesStub([
    {
      children: [
        {
          id: 'page',
          index: true,
          loader: () => readRootData().language,
          shouldRevalidate: shouldRevalidatePersistCookieAction,
        },
      ],
      Component: Root,
      HydrateFallback: Loading,
      loader: readRootData,
      path: '/',
    },
    {
      action: async (args) => {
        const response = await action(args);
        jar.cookie = response.headers.get('Set-Cookie') ?? '';

        return response;
      },
      path: '/_action/persist-cookie',
    },
  ]);

  render(<Stub />);

  return jar;
};

describe('useLanguage', () => {
  it('starts in the default language of the app', async () => {
    renderApp();

    expect(await screen.findByText('app es, page es')).toBeDefined();
  });

  it('saves the picked language for this app and reloads every loader with it', async () => {
    const jar = renderApp();

    fireEvent.click(await screen.findByRole('button'));

    expect(await screen.findByText('app nl, page nl')).toBeDefined();
    expect(jar.cookie).toContain('my-app-language=nl');
  });

  it('saves through one named fetcher, so every picker shares the same save', async () => {
    renderApp();

    fireEvent.click(await screen.findByRole('button'));

    expect(await screen.findByText('persist-language')).toBeDefined();
  });
});
