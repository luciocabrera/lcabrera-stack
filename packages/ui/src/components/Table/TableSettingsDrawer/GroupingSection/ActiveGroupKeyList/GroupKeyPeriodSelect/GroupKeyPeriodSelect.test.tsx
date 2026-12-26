// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumnGroupingCapability } from '#ui/components/Table/Table.types';

const { capabilityRef, columnsRef, mockSetGroupKeyPeriod, periodsRef } =
  vi.hoisted(() => ({
    capabilityRef: { current: undefined as unknown },
    columnsRef: { current: [] as readonly Record<string, unknown>[] },
    mockSetGroupKeyPeriod: vi.fn(),
    periodsRef: { current: {} as Record<string, string> },
  }));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook',
  () => ({ useGetColumns: () => columnsRef.current }),
);

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableColumnGroupingCapability: () => capabilityRef.current,
}));

vi.mock('../../../TableDrawerContext/actions', () => ({
  useSetGroupKeyPeriod: () => mockSetGroupKeyPeriod,
}));

vi.mock('../../../TableDrawerContext/selectors', () => ({
  useGetGroupingPeriods: () => periodsRef.current,
}));

import { typography } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { GroupKeyPeriodSelect } from './GroupKeyPeriodSelect.component';

const SOURCES = import.meta.glob<string>(
  '/src/design-system/tokens/{commons,touchText}.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

const dateCapability: TableColumnGroupingCapability = {
  aggregates: ['count', 'countDistinct', 'max', 'min'],
  canGroup: false,
  column: 'order_date',
  distinctEstimate: 1800,
  periods: ['month', 'quarter', 'year'],
  refusal: 'too-many-distinct',
  role: 'dimension',
  typeName: 'date',
};

const renderSelect = () =>
  render(
    <GroupKeyPeriodSelect
      columnKey='order_date'
      isBusy={false}
      label='Order Date'
    />,
  );

const getSelect = () =>
  screen.queryByLabelText('Order Date grouping granularity');

afterEach(() => {
  cleanup();
  capabilityRef.current = undefined;
  columnsRef.current = [];
  periodsRef.current = {};
});

const getOptionLabels = () =>
  [...screen.getAllByRole('option')].map((option) => option.textContent);

const readFontSize = (condition?: string) =>
  readStylexDeclaration({
    className: getSelect()?.className,
    condition,
    property: 'font-size',
    rules,
  });

describe('GroupKeyPeriodSelect', () => {
  it('offers exactly the granularities the route reports, plus the raw column', () => {
    capabilityRef.current = dateCapability;

    renderSelect();

    expect(
      [...screen.getAllByRole('option')].map((option) => option.textContent),
    ).toStrictEqual(['Raw', 'Month', 'Quarter', 'Year']);
  });

  it('has 12px text, and at least 16px on a touch screen', () => {
    capabilityRef.current = dateCapability;

    renderSelect();

    expect(readFontSize()).toBe(typography.fontSizeXs);
    expect(readFontSize('@media (pointer: coarse)')).toBe(
      `max(16px,${typography.fontSizeXs})`,
    );
  });

  it('renders nothing at all for a column with no granularities', () => {
    capabilityRef.current = { ...dateCapability, periods: [] };

    renderSelect();

    expect(getSelect()).toBeNull();
  });

  it('renders nothing when the route declared no capability for the column', () => {
    renderSelect();

    expect(getSelect()).toBeNull();
  });

  it('shows the staged granularity, and stages a change', () => {
    capabilityRef.current = dateCapability;
    periodsRef.current = { order_date: 'quarter' };

    renderSelect();

    const select = getSelect() as HTMLSelectElement;

    expect(select.value).toBe('quarter');

    fireEvent.change(select, { target: { value: 'year' } });

    expect(mockSetGroupKeyPeriod).toHaveBeenCalledWith({
      columnKey: 'order_date',
      period: 'year',
    });
  });

  it('clears the granularity when the raw option is chosen', () => {
    capabilityRef.current = dateCapability;
    periodsRef.current = { order_date: 'month' };

    renderSelect();

    fireEvent.change(getSelect() as HTMLSelectElement, {
      target: { value: '' },
    });

    expect(mockSetGroupKeyPeriod).toHaveBeenCalledWith({
      columnKey: 'order_date',
      period: undefined,
    });
  });

  it('shows the raw option when nothing is staged for this key', () => {
    capabilityRef.current = dateCapability;
    periodsRef.current = { some_other_column: 'year' };

    renderSelect();

    expect((getSelect() as HTMLSelectElement).value).toBe('');
  });
});

type RenderStagedArgs = {
  readonly isRawPeriodHidden?: boolean;
  readonly staged: Record<string, string>;
};

const renderStaged = ({
  isRawPeriodHidden = true,
  staged,
}: RenderStagedArgs) => {
  capabilityRef.current = dateCapability;
  columnsRef.current = [
    { key: 'ship_date', label: 'Ship Date' },
    {
      grouping: { isRawPeriodHidden },
      key: 'order_date',
      label: 'Order Date',
    },
  ];
  periodsRef.current = staged;

  renderSelect();

  return getSelect() as HTMLSelectElement;
};

describe('a column that leaves Raw out of its periods', () => {
  it('lists only the periods the capability offers', () => {
    const select = renderStaged({ staged: { order_date: 'quarter' } });

    expect(getOptionLabels()).toStrictEqual(['Month', 'Quarter', 'Year']);
    expect(select.value).toBe('quarter');
  });

  it('still lists Raw while the key is raw, so the select shows what the table groups by', () => {
    const select = renderStaged({ staged: {} });

    expect(getOptionLabels()).toStrictEqual([
      'Raw',
      'Month',
      'Quarter',
      'Year',
    ]);
    expect(select.value).toBe('');
  });

  it('keeps Raw for a column that sets the flag off', () => {
    renderStaged({
      isRawPeriodHidden: false,
      staged: { order_date: 'month' },
    });

    expect(getOptionLabels()).toStrictEqual([
      'Raw',
      'Month',
      'Quarter',
      'Year',
    ]);
  });
});
