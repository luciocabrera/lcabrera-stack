// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { useLocale } from './useLocale.hook';

const Probe = () => <p>{useLocale()}</p>;

afterEach(cleanup);

describe('useLocale', () => {
  it('answers the default locale without a provider', () => {
    render(<Probe />);

    expect(screen.getByText('en-US')).toBeDefined();
  });

  it('follows the nearest locale and keeps it where a provider sets none', () => {
    render(
      <TranslationsProvider locale='sv'>
        <TranslationsProvider translations={{ common: { accept: 'Ja' } }}>
          <Probe />
        </TranslationsProvider>
        <TranslationsProvider locale='fa'>
          <Probe />
        </TranslationsProvider>
      </TranslationsProvider>,
    );

    expect(screen.getByText('sv')).toBeDefined();
    expect(screen.getByText('fa')).toBeDefined();
  });

  it.each(['es_ES', 'zz', ''])('ignores the locale "%s"', (locale) => {
    render(
      <TranslationsProvider locale={locale}>
        <Probe />
      </TranslationsProvider>,
    );

    expect(screen.getByText('en-US')).toBeDefined();
  });
});
