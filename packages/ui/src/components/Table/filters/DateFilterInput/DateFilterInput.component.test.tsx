// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { DateFilter } from '#ui/types/filterOperators.types';

import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import { DateFilterInput } from './DateFilterInput.component';

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Table/filters/DateFilterInput/DateFilterInput.stylex.ts',
    '/src/design-system/tokens/touchText.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const read = await createStylexDeclarationReader(SOURCES);

const RANGE: DateFilter = {
  operator: 'between',
  type: 'date',
  value: '2024-01-01',
  value2: '2024-12-31',
};

const renderRange = () => {
  const onChange = vi.fn();

  render(
    <DateFilterInput
      columnKey='createdAt'
      filter={RANGE}
      onChange={onChange}
      operator='between'
    />,
  );

  return onChange;
};

afterEach(cleanup);

const dateInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('input[type="date"]'),
];

describe('DateFilterInput', () => {
  it('renders a single date input for a non-between operator', () => {
    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={undefined}
        onChange={vi.fn()}
        operator='after'
      />,
    );

    const inputs = dateInputs();
    expect(inputs).toHaveLength(1);
    expect(inputs[0]?.value).toBe('');
  });

  it('emits a date filter with the controlled operator on change', () => {
    const onChange = vi.fn();

    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={undefined}
        onChange={onChange}
        operator='before'
      />,
    );

    fireEvent.change(dateInputs()[0] as HTMLInputElement, {
      target: { value: '2024-06-01' },
    });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'before',
      type: 'date',
      value: '2024-06-01',
    });
  });

  it('keeps a range on one line, except on a touch screen too narrow for it', () => {
    renderRange();

    const element = dateInputs()[0]?.parentElement as HTMLElement;

    expect(read({ element, property: 'flex-wrap' })).toBe('nowrap');
    expect(
      read({
        condition: '@media (pointer: coarse)',
        element,
        property: 'flex-wrap',
      }),
    ).toBe('wrap');
  });

  it('renders two date inputs seeded from a between filter', () => {
    renderRange();

    const [start, end] = dateInputs();
    expect(start?.value).toBe('2024-01-01');
    expect(end?.value).toBe('2024-12-31');
    expect(screen.getByText('to')).not.toBeNull();
  });

  it('keeps the start date when only the end date changes in a between filter', () => {
    const onChange = renderRange();

    fireEvent.change(dateInputs()[1] as HTMLInputElement, {
      target: { value: '2025-01-15' },
    });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '2025-01-15',
    });
  });

  it('emits an undefined upper bound when the end date is cleared', () => {
    const onChange = renderRange();

    fireEvent.change(dateInputs()[1] as HTMLInputElement, {
      target: { value: '' },
    });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: undefined,
    });
  });

  it('keeps the one-time-code hint and the password manager attributes on both ends of a range', () => {
    renderRange();

    const inputs = dateInputs();

    expect(inputs).toHaveLength(2);
    for (const input of inputs) {
      expect({
        autocomplete: input.getAttribute('autocomplete'),
        dataset: Object.fromEntries(Object.entries(input.dataset)),
      }).toStrictEqual({
        autocomplete: 'one-time-code',
        dataset: {
          '1pIgnore': 'true',
          bwignore: 'true',
          formType: 'other',
          lpignore: 'true',
        },
      });
    }
  });
});
