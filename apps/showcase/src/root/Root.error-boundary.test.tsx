// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { loadTranslations } from '@/i18n/translations';
import { translationsEs } from '@/i18n/translations.es';

import { ErrorBoundary } from './Root.error-boundary';

const Failing = () => {
  throw new Error('boom');
};

const renderFailure = (language?: string) => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const Stub = createRoutesStub([
    { Component: Failing, ErrorBoundary, id: 'root', path: '/' },
  ]);

  render(
    <Stub hydrationData={{ loaderData: { root: language && { language } } }} />,
  );
};

beforeAll(async () => {
  await loadTranslations('es');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('root ErrorBoundary', () => {
  it('shows the failure in the language of the reader', async () => {
    renderFailure('es');

    expect(
      await screen.findByText(String(translationsEs.errors?.rootTitle)),
    ).toBeDefined();
  });

  it('falls back to English when the root data never arrived', async () => {
    renderFailure();

    expect(await screen.findByRole('heading')).toBeDefined();
    expect(
      screen.queryByText(String(translationsEs.errors?.rootTitle)),
    ).toBeNull();
  });
});
