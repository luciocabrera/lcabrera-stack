// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { DateFilter } from '#ui/types/filterOperators.types';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { DateFilterInput } from './DateFilterInput.component';

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Table/filters/DateFilterInput/DateFilterInput.stylex.ts',
    '/src/design-system/tokens/touchText.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

afterEach(cleanup);

const dateInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('input[type="date"]'),
];

const readFlexWrap = (condition?: string) =>
  readStylexDeclaration({
    className: dateInputs()[0]?.parentElement?.className,
    condition,
    property: 'flex-wrap',
    rules,
  });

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
    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={undefined}
        onChange={vi.fn()}
        operator='between'
      />,
    );

    expect(readFlexWrap()).toBe('nowrap');
    expect(readFlexWrap('@media (pointer: coarse)')).toBe('wrap');
  });

  it('renders two date inputs seeded from a between filter', () => {
    const filter: DateFilter = {
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '2024-12-31',
    };

    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={filter}
        onChange={vi.fn()}
        operator='between'
      />,
    );

    const [start, end] = dateInputs();
    expect(start?.value).toBe('2024-01-01');
    expect(end?.value).toBe('2024-12-31');
    expect(screen.getByText('to')).not.toBeNull();
  });

  it('keeps the start date when only the end date changes in a between filter', () => {
    const filter: DateFilter = {
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '2024-12-31',
    };
    const onChange = vi.fn();

    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={filter}
        onChange={onChange}
        operator='between'
      />,
    );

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
    const filter: DateFilter = {
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '2024-12-31',
    };
    const onChange = vi.fn();

    render(
      <DateFilterInput
        columnKey='createdAt'
        filter={filter}
        onChange={onChange}
        operator='between'
      />,
    );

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
});
