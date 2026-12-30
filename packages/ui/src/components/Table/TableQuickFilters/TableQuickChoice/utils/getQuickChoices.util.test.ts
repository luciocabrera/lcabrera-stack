import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { getQuickChoices } from './getQuickChoices.util';

const STATUS = {
  filterOptionsDescriptor: {
    kind: 'static',
    labels: { c: 'Confirmed', n: 'No-show' },
    values: ['c', 'n', 'all'],
  },
} as const;

type ReadArgs = {
  readonly column?: Parameters<typeof getQuickChoices>[0]['column'];
  readonly filter?: ColumnFilter;
};

const read = ({ column = STATUS, filter }: ReadArgs) => {
  const { isHeld, options, selected, toFilter } = getQuickChoices({
    column,
    filter,
    summary: filter && 'the summary',
    translations: DEFAULT_TRANSLATIONS.filters,
  });

  return {
    chosen: options.find(({ value }) => value === selected)?.label,
    isHeld,
    labels: options.map(({ label }) => label),
    pick: (label: string) =>
      toFilter(options.find((option) => option.label === label)?.value ?? ''),
  };
};

describe('getQuickChoices', () => {
  it('lists the options by their labels after "All"', () => {
    const { chosen, isHeld, labels, pick } = read({});

    expect(labels).toStrictEqual(['All', 'Confirmed', 'No-show', 'all']);
    expect(chosen).toBe('All');
    expect(isHeld).toBe(false);
    expect(pick('All')).toBeUndefined();
    expect(pick('No-show')).toStrictEqual({
      operator: 'equals',
      type: 'select',
      values: ['n'],
    });
    expect(pick('all')).toStrictEqual({
      operator: 'equals',
      type: 'select',
      values: ['all'],
    });
  });

  it.each([
    { filter: { type: 'select', values: ['n'] } as const },
    { filter: { type: 'select', value: 'n' } as const },
    { filter: { type: 'multiSelect', values: ['n'] } as const },
    { filter: { operator: 'equals', type: 'text', value: 'n' } as const },
  ])('shows the one value of $filter', ({ filter }) => {
    expect(read({ filter })).toMatchObject({
      chosen: 'No-show',
      isHeld: false,
    });
  });

  it('names the first of several values and counts the others', () => {
    expect(
      read({ filter: { type: 'multiSelect', values: ['c', 'n', 'all'] } }),
    ).toMatchObject({
      chosen: 'Confirmed +2',
      isHeld: true,
      labels: ['Confirmed +2', 'All', 'Confirmed', 'No-show', 'all'],
    });
  });

  it.each([
    { filter: { operator: 'notEquals', type: 'select', values: ['n'] } },
    { filter: { operator: 'contains', type: 'text', value: 'n' } },
    { filter: { operator: 'isEmpty', type: 'empty' } },
    { filter: { type: 'select', values: ['gone'] } },
  ] as const)('writes out $filter, which it cannot hold', ({ filter }) => {
    expect(read({ filter })).toMatchObject({
      chosen: 'the summary',
      isHeld: true,
    });
  });

  it('offers yes and no for a yes/no column', () => {
    const { chosen, labels, pick } = read({
      column: { dataType: 'boolean' },
      filter: { type: 'boolean', value: false },
    });

    expect(labels).toStrictEqual(['All', 'True', 'False']);
    expect(chosen).toBe('False');
    expect(pick('True')).toStrictEqual({ type: 'boolean', value: true });
    expect(pick('False')).toStrictEqual({ type: 'boolean', value: false });
  });

  it('has nothing to list without options', () => {
    expect(read({ column: {} }).labels).toStrictEqual(['All']);
  });
});
