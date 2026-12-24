// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { DesignSystemSize } from '#ui/types/design-system.types';

import { Textarea } from '#ui/components/Textarea';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

type LinesArgs = {
  readonly count: number;
  readonly paddingBlock: string;
};

type ReadArgs = {
  readonly element: HTMLElement;
  readonly property: string;
};

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Form/fields/formInput.stylex.ts',
    '/src/components/Textarea/Textarea.stylex.ts',
    '/src/design-system/tokens/commons.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

const CUSTOM_PROPERTY = /^var\((--[\w-]+)\)$/u;

const read = ({ element, property }: ReadArgs) => {
  const declared = readStylexDeclaration({
    className: element.getAttribute('class') ?? undefined,
    property,
    rules,
  });
  const name = CUSTOM_PROPERTY.exec(declared ?? '')?.[1] ?? '';

  return element.style.getPropertyValue(name) || declared;
};

const readBlockSize = (element: HTMLElement) => ({
  max: read({ element, property: 'max-height' }),
  min: read({ element, property: 'min-height' }),
});

const lines = ({ count, paddingBlock }: LinesArgs) =>
  `calc(${count}lh + 2 * ${paddingBlock} + 2px)`;

afterEach(cleanup);

describe('Textarea block size', () => {
  it('sizes itself to its content', () => {
    render(<Textarea aria-label='Notes' />);

    const textarea = screen.getByRole('textbox');

    expect([
      read({ element: textarea, property: 'field-sizing' }),
      read({ element: textarea, property: 'height' }),
    ]).toStrictEqual(['content', 'auto']);
  });

  it('grows from two lines to twenty when it is given neither rows nor maxRows', () => {
    render(<Textarea aria-label='Notes' />);

    const textarea = screen.getByRole('textbox');

    expect([
      read({ element: textarea, property: 'padding' }),
      readBlockSize(textarea),
    ]).toStrictEqual([
      `${spacing.xs} ${spacing.sm}`,
      {
        max: lines({ count: 20, paddingBlock: spacing.xs }),
        min: lines({ count: 2, paddingBlock: spacing.xs }),
      },
    ]);
  });

  it('starts as tall as its rows and keeps the rows attribute for a browser without field sizing', () => {
    render(<Textarea aria-label='Notes' rows={3} />);

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');

    expect([textarea.rows, readBlockSize(textarea)]).toStrictEqual([
      3,
      {
        max: lines({ count: 20, paddingBlock: spacing.xs }),
        min: lines({ count: 3, paddingBlock: spacing.xs }),
      },
    ]);
  });

  it('stops growing at maxRows lines', () => {
    render(<Textarea aria-label='Notes' maxRows={5} rows={3} />);

    expect(readBlockSize(screen.getByRole('textbox'))).toStrictEqual({
      max: lines({ count: 5, paddingBlock: spacing.xs }),
      min: lines({ count: 3, paddingBlock: spacing.xs }),
    });
  });

  it.each([
    { paddingBlock: '0px', size: 'embedded' },
    { paddingBlock: spacing.sm, size: 'lg' },
    { paddingBlock: spacing.xs, size: 'md' },
    { paddingBlock: '0px', size: 'mini' },
    { paddingBlock: spacing.xxs, size: 'sm' },
  ] satisfies readonly {
    readonly paddingBlock: string;
    readonly size: DesignSystemSize;
  }[])(
    'adds the $size size block padding to the lines it grows between',
    ({ paddingBlock, size }) => {
      render(<Textarea aria-label='Notes' rows={4} size={size} />);

      const textarea = screen.getByRole('textbox');

      expect([
        read({ element: textarea, property: 'padding-block' }),
        readBlockSize(textarea),
      ]).toStrictEqual([
        paddingBlock === '0px' ? '0' : paddingBlock,
        {
          max: lines({ count: 20, paddingBlock }),
          min: lines({ count: 4, paddingBlock }),
        },
      ]);
    },
  );
});
