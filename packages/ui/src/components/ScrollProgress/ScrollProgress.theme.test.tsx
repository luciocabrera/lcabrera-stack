// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { ScrollProgressProps } from '#ui/components/ScrollProgress';

import { ScrollProgress } from '#ui/components/ScrollProgress';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';

import { lineStyles, lineTheme } from './ScrollProgress.fixtures.stylex';

const SOURCES = import.meta.glob<string>(
  '/src/components/ScrollProgress/*.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const codes = await Promise.all(
  Object.entries(SOURCES).map(([path, source]) =>
    compileStylexCode({ path: path.replace('/src/', ''), source }),
  ),
);

const css = codes
  .flatMap((code) => code.matchAll(/ltr: "([^"]+)"/gu).toArray())
  .map(([, rule = '']) => rule)
  .join('\n');

const readLook = (customStylex?: ScrollProgressProps['customStylex']) => {
  const { getByTestId } = render(
    <div data-testid='page'>
      <style>{css}</style>
      <ScrollProgress customStylex={customStylex} />
    </div>,
  );
  const line = getByTestId('page').querySelector('[aria-hidden]');

  if (line === null) throw new Error('The line did not render.');

  const { backgroundColor, height, opacity } = getComputedStyle(line);

  return { backgroundColor, height, opacity };
};

const THEMED = { backgroundColor: 'rgb(194, 65, 12)', height: '4px' } as const;

afterEach(() => {
  cleanup();
});

describe('ScrollProgress theme', () => {
  it('draws the line in the colour and thickness of a theme passed as customStylex', () => {
    expect(readLook(lineTheme)).toMatchObject(THEMED);
  });

  it('draws the line in its own colour and thickness without the theme', () => {
    const { backgroundColor, height } = readLook(lineStyles.faded);

    expect(height).toBe('3px');
    expect(backgroundColor).not.toBe(THEMED.backgroundColor);
  });

  it('applies a theme and a style passed together in a list', () => {
    expect(readLook([lineStyles.faded, lineTheme])).toStrictEqual({
      ...THEMED,
      opacity: '0.5',
    });
  });

  it('types customStylex to take a theme, alone or among styles, and nothing that is not StyleX', () => {
    expectTypeOf(lineTheme).toExtend<ScrollProgressProps['customStylex']>();
    expectTypeOf([lineStyles.faded, lineTheme]).toExtend<
      ScrollProgressProps['customStylex']
    >();
    expectTypeOf<'p-4'>().not.toExtend<ScrollProgressProps['customStylex']>();
    expectTypeOf<readonly ['p-4']>().not.toExtend<
      ScrollProgressProps['customStylex']
    >();
  });
});
