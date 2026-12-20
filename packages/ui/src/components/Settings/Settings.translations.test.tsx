// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';

import { Settings } from './Settings.component';

const TranslatedSettings = () => (
  <GlobalSettingsProvider>
    <TranslationsProvider translations={markTranslations()}>
      <Settings />
    </TranslationsProvider>
  </GlobalSettingsProvider>
);

afterEach(cleanup);

describe('Settings translations', () => {
  it.each([
    'Navigation',
    'Pinning',
    'Grouping',
    'Table Display',
    'Table Panel',
  ])('takes every text of the %s tab from the translations', (tab) => {
    const Stub = createRoutesStub([
      { Component: TranslatedSettings, path: '/' },
    ]);
    const { container } = render(<Stub />);

    fireEvent.click(screen.getByRole('tab', { name: `«${tab}»` }));

    expect(
      screen.getByRole('tab', { name: `«${tab}»`, selected: true }),
    ).toBeDefined();
    expect(listUnmarkedTexts(container)).toStrictEqual([]);
  });
});
