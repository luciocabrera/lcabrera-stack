// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { DateFilterInput } from './DateFilterInput';
import { NumberFilterInput } from './NumberFilterInput';
import { TextFilterInput } from './TextFilterInput';

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetDeclaredColumn.hook',
  () => ({ useGetDeclaredColumn: vi.fn() }),
);

vi.mock(
  '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook',
  () => ({ useGetTableLocale: () => 'en-US' }),
);

type Row = { readonly value: string };

const SHARED_PROPS = {
  columnKey: 'value',
  filter: undefined,
  onChange: vi.fn(),
} as const;

const AUTOFILL_ATTRIBUTES = {
  autocomplete: 'one-time-code',
  'data-1p-ignore': 'true',
  'data-bwignore': 'true',
  'data-form-type': 'other',
  'data-lpignore': 'true',
};

const readAutofillAttributes = (input: HTMLInputElement) =>
  Object.fromEntries(
    [...input.attributes]
      .filter(({ name }) => name === 'autocomplete' || name.startsWith('data-'))
      .map(({ name, value }) => [name, value]),
  );

afterEach(cleanup);

describe('Table filter inputs', () => {
  it.each([
    {
      count: 1,
      element: <TextFilterInput<Row> {...SHARED_PROPS} operator='contains' />,
      name: 'text',
    },
    {
      count: 1,
      element: <NumberFilterInput<Row> {...SHARED_PROPS} operator='equals' />,
      name: 'number',
    },
    {
      count: 2,
      element: <NumberFilterInput<Row> {...SHARED_PROPS} operator='between' />,
      name: 'number range',
    },
    {
      count: 1,
      element: <DateFilterInput {...SHARED_PROPS} operator='after' />,
      name: 'date',
    },
    {
      count: 2,
      element: <DateFilterInput {...SHARED_PROPS} operator='between' />,
      name: 'date range',
    },
  ])(
    'keeps one-time-code and the password manager attributes on the $name filter',
    ({ count, element }) => {
      const { container } = render(element);

      expect(
        [...container.querySelectorAll('input')].map((input) =>
          readAutofillAttributes(input),
        ),
      ).toStrictEqual(Array.from({ length: count }, () => AUTOFILL_ATTRIBUTES));
    },
  );
});
