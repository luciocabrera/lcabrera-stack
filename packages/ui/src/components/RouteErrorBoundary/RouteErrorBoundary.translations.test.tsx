// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { RootErrorBoundary } from '#ui/components/RootErrorBoundary/RootErrorBoundary.component';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';

import { RouteErrorBoundary } from './RouteErrorBoundary.component';

const marked = (children: ReactNode) => (
  <TranslationsProvider translations={markTranslations()}>
    {children}
  </TranslationsProvider>
);

const TranslatedRouteError = () =>
  marked(<RouteErrorBoundary defaultMessage='«App message»' error='boom' />);

const TranslatedRootError = () => marked(<RootErrorBoundary error='boom' />);

afterEach(cleanup);

describe('error boundary translations', () => {
  it.each([
    { Component: TranslatedRouteError, name: 'route' },
    { Component: TranslatedRootError, name: 'root' },
  ])(
    'takes every text of the $name boundary from the translations',
    ({ Component }) => {
      const Stub = createRoutesStub([{ Component, path: '/' }]);
      const { container } = render(<Stub />);

      expect(container.textContent).toContain('«');
      expect(listUnmarkedTexts(container)).toStrictEqual([]);
    },
  );
});
