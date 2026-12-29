// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from '../FilterItem.stylex';
import { FilterItemHeader } from './FilterItemHeader.component';

const { state } = vi.hoisted(() => ({
  state: {
    expanded: [] as readonly string[],
    filter: undefined as ColumnFilter | undefined,
  },
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetDeclaredColumn: () => ({
    dataType: 'string',
    filterOptionsDescriptor: {
      kind: 'static',
      labels: { 'no-show': 'Did not come' },
      values: ['no-show', 'done'],
    },
    key: 'status',
    label: 'Status',
  }),
}));
vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableSettingsExpandedFilters: () => vi.fn(),
}));
vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableLocale: () => 'en-US',
  useGetTableSettingsExpandedFilters: () => state.expanded,
}));
vi.mock('../../../../TableDrawerContext/selectors', () => ({
  useGetColumnFilters: () => ({ status: state.filter }),
}));
vi.mock('../useRemoveFilterItem.hook', () => ({
  useRemoveFilterItem: () => vi.fn(),
}));

const VALID: ColumnFilter = {
  type: 'multiSelect',
  values: ['no-show', 'done'],
};
const INVALID: ColumnFilter = { type: 'multiSelect', values: [] };

const renderToggle = ({
  expanded = [],
  filter,
}: {
  readonly expanded?: readonly string[];
  readonly filter: ColumnFilter;
}) => {
  state.expanded = expanded;
  state.filter = filter;
  render(<FilterItemHeader columnKey='status' isBusy={false} />);

  return screen.getAllByRole('button')[0];
};

const isCutOff = (toggle: HTMLElement | undefined) => {
  const label = toggle?.children[1];

  return (
    label !== undefined &&
    hasStylexStyle({
      element: label,
      style: styles.filterItemLabelBesideSummary,
    })
  );
};

afterEach(cleanup);

describe('FilterItemHeader', () => {
  it('says what a collapsed filter does, in the labels of its options', () => {
    expect(renderToggle({ filter: VALID })?.textContent).toBe(
      '▶Status: Did not come, done',
    );
    expect(screen.getByTitle('Did not come, done')).toBeDefined();
  });

  it('leaves the condition to the fields when it is open', () => {
    expect(
      renderToggle({ expanded: ['status'], filter: VALID })?.textContent,
    ).toBe('▼Status');
  });

  it('marks a filter that is not valid and says nothing about it', () => {
    expect(renderToggle({ filter: INVALID })?.textContent).toBe(
      '▶Status ⚠️ Invalid',
    );
  });

  it('cuts the name off only where a condition stands beside it', () => {
    const closed = renderToggle({ filter: VALID });

    expect(isCutOff(closed)).toBe(true);
    expect(closed?.children[1]?.getAttribute('title')).toBe('Status');
    cleanup();

    const open = renderToggle({ expanded: ['status'], filter: VALID });

    expect(isCutOff(open)).toBe(false);
    expect(open?.children).toHaveLength(2);
    expect(open?.querySelector('[title]')).toBeNull();
  });
});
