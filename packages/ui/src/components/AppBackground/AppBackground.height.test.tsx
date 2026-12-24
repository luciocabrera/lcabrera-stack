// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { AppBackground } from './AppBackground.component';

const PATH = 'components/AppBackground/AppBackground.stylex.ts';

const SOURCES = import.meta.glob<string>(
  '/src/components/AppBackground/AppBackground.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules([
  { path: PATH, source: SOURCES[`/src/${PATH}`] ?? '' },
]);

const renderHeight = (shouldFillViewport?: boolean) => {
  render(
    <AppBackground shouldFillViewport={shouldFillViewport}>
      <p>Content</p>
    </AppBackground>,
  );

  const base = screen.getByText('Content').parentElement?.parentElement;

  return readStylexDeclaration({
    className: base?.getAttribute('class') ?? undefined,
    property: 'height',
    rules,
  });
};

afterEach(() => {
  cleanup();
});

describe('AppBackground height', () => {
  it.each([undefined, true])(
    'follows the visible viewport, with the static one as a fallback, when shouldFillViewport is %s',
    (shouldFillViewport) => {
      expect(renderHeight(shouldFillViewport)?.split(';height:')).toStrictEqual(
        ['100vh', '100dvh'],
      );
    },
  );

  it('fills its parent when shouldFillViewport is off', () => {
    expect(renderHeight(false)).toBe('100%');
  });
});
