// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { TextFieldDef } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import { TextField } from './TextField.component';

type Values = { readonly body: string };

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Form/fields/formInput.stylex.ts',
    '/src/components/Form/fields/TextField/TextField.stylex.ts',
    '/src/components/Textarea/Textarea.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const read = await createStylexDeclarationReader(SOURCES);

const lines = (count: number) => `calc(${count}lh + 2 * ${spacing.xs} + 2px)`;

const renderTextarea = (
  overrides: Partial<Pick<TextFieldDef<Values>, 'maxRows' | 'rows'>>,
) => {
  const field: TextFieldDef<Values> = {
    accessor: 'body',
    label: 'Body',
    type: 'textarea',
    ...overrides,
  };

  render(
    <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
      <TextField<Values> field={field} />
    </FormProvider>,
  );

  const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');

  return {
    max: read({ element: textarea, property: 'max-height' }),
    min: read({ element: textarea, property: 'min-height' }),
    rows: textarea.getAttribute('rows'),
  };
};

afterEach(cleanup);

describe('TextField textarea block size', () => {
  it('starts as tall as the form default and grows to the Textarea default without rows or maxRows', () => {
    expect(renderTextarea({})).toStrictEqual({
      max: lines(20),
      min: '5.5rem',
      rows: null,
    });
  });

  it('starts as tall as its rows', () => {
    expect(renderTextarea({ rows: 12 })).toStrictEqual({
      max: lines(20),
      min: lines(12),
      rows: '12',
    });
  });

  it('grows to its maxRows lines before it scrolls and keeps the form default start', () => {
    expect(renderTextarea({ maxRows: 30 })).toStrictEqual({
      max: lines(30),
      min: '5.5rem',
      rows: null,
    });
  });

  it('takes rows and maxRows together', () => {
    expect(renderTextarea({ maxRows: 30, rows: 12 })).toStrictEqual({
      max: lines(30),
      min: lines(12),
      rows: '12',
    });
  });
});
