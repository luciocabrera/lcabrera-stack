// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  TableAggregateFn,
  TableColumnGroupingCapability,
} from '#ui/components/Table/Table.types';

const { MockTableActionsPopover } = vi.hoisted(() => ({
  MockTableActionsPopover: vi.fn(
    ({
      children,
    }: {
      readonly ariaLabel: string;
      readonly children: (ctx: { readonly closeMenu: () => void }) => ReactNode;
      readonly label: ReactNode;
    }) => <div>{children({ closeMenu: mockCloseMenu })}</div>,
  ),
}));

const mockCloseMenu = vi.fn();

const { columnsRef, NO_COLLAPSED_GROUP_PATHS, NO_ROWS } = vi.hoisted(() => ({
  columnsRef: { current: [] as readonly Record<string, unknown>[] },
  NO_COLLAPSED_GROUP_PATHS: new Set<string>(),
  NO_ROWS: [] as readonly Record<string, unknown>[],
}));

const {
  appliedAggregatesRef,
  capabilityRef,
  groupingKeysRef,
  isGroupingEnabledRef,
} = vi.hoisted(() => ({
  appliedAggregatesRef: {
    current: [] as readonly { columnKey: string; fn: TableAggregateFn }[],
  },
  capabilityRef: {
    current: undefined as TableColumnGroupingCapability | undefined,
  },
  groupingKeysRef: { current: [] as readonly string[] },
  isGroupingEnabledRef: { current: false },
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/actions', () => ({
  useSetColumnPinning: () => vi.fn(),
  useSetColumnSorting: () => vi.fn(),
  useSetColumnVisibility: () => vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/grouping/actions', () => ({
  useAddTableColumnAggregate: () => vi.fn(),
  useClearTableGrouping: () => vi.fn(),
  useRemoveTableColumnAggregate: () => vi.fn(),
  useToggleTableGroupKey: () => vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/grouping/selectors', () => ({
  useGetTableGroupingAggregates: () => appliedAggregatesRef.current,
  useGetTableGroupingKeys: () => groupingKeysRef.current,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableColumnGroupingCapability: () => capabilityRef.current,
  useGetTableIsGroupingEnabled: () => isGroupingEnabledRef.current,
  useGetTableIsGroupingLocked: () => false,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetColumns: () => columnsRef.current,
  useGetNormalizedColumn: () => ({ key: 'name', label: 'Name' }),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableColumnSelectedKey: () => vi.fn(),
  useSetTableDrawersOpenState: () => vi.fn(),
}));

// The grouping section's fold-all pair reads the rows and the collapsed set to
// decide whether either action has anything to do. Neither is what this file
// asserts — it checks which sections the menu composes — so both are stubbed
// empty, which is also the state that renders them disabled.
vi.mock('#ui/components/Table/contexts/TableConfig/expansion/actions', () => ({
  useSetAllTableGroupsExpanded: () => vi.fn(),
  useSetTableGroupLevelExpanded: () => vi.fn(),
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/expansion/selectors',
  () => ({
    useGetTableCanDrillGroups: () => false,
    useGetTableDefaultGroupFold: () => 'expanded',
    useGetTableToggledGroupPaths: () => NO_COLLAPSED_GROUP_PATHS,
  }),
);

vi.mock('#ui/components/Table/contexts/TableData/data/selectors', () => ({
  useGetTableData: () => NO_ROWS,
}));

vi.mock(
  '#ui/components/Table/ResetColumnWidthsButton/ResetColumnWidthsButton.component',
  () => ({
    ResetColumnWidthsButton: () => (
      <button type='button'>Reset Column Widths</button>
    ),
  }),
);

vi.mock('#ui/components/Table/TableActionsPopover', () => ({
  TableActionsPopover: MockTableActionsPopover,
  TableActionsPopoverSeparator: () => <hr />,
  tableActionsPopoverStyles: {
    menuActions: {},
    menuIcon: {},
    menuItem: {},
  },
}));

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';

import { TableHeaderActionsMenu } from './TableHeaderActionsMenu.component';

const getMenuButton = (label: string) => {
  const button = screen.getByText(label).closest('button');
  if (button === null) throw new Error(`No button for "${label}"`);
  return button;
};

afterEach(() => {
  cleanup();
  appliedAggregatesRef.current = [];
  capabilityRef.current = undefined;
  columnsRef.current = [];
  groupingKeysRef.current = [];
  isGroupingEnabledRef.current = false;
});

describe('TableHeaderActionsMenu', () => {
  it('renders nothing when there is no sortable/pinnable/settings action', () => {
    const { container } = render(
      <TableHeaderActionsMenu
        columnKey='id'
        columnLabel='ID'
        hasSettings={false}
        isSortable={false}
        isStatic
      />,
    );

    expect(container.firstChild).toBeNull();
    expect(MockTableActionsPopover).not.toHaveBeenCalled();
  });

  it('renders only the sort section for a sortable static column without settings', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings={false}
        isSortable
        isStatic
      />,
    );

    expect(screen.getByText('Ascending')).not.toBeNull();
    expect(screen.getByText('Descending')).not.toBeNull();
    expect(screen.queryByText('Pin Left')).toBeNull();
    expect(screen.queryByText('Pin Right')).toBeNull();
    expect(screen.queryByText('Hide Column')).toBeNull();
    expect(screen.queryByText('Manage Column')).toBeNull();
  });

  it('composes every section when the column is sortable, movable, and has settings', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings
        isSortable
        isStatic={false}
      />,
    );

    for (const label of [
      'Ascending',
      'Descending',
      'Clear Sorting',
      'Pin Left',
      'Pin Right',
      'Clear Pinning',
      'Hide Column',
      'Manage Column',
    ]) {
      expect(screen.getByText(label)).not.toBeNull();
    }
  });

  it('separates each rendered section from the one above it', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings
        isSortable
        isStatic={false}
      />,
    );

    expect(screen.getAllByRole('separator')).toHaveLength(3);
  });

  it('renders no leading separator when the sort section is absent', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings={false}
        isSortable={false}
        isStatic={false}
      />,
    );

    expect(screen.getAllByRole('separator')).toHaveLength(1);
  });

  it('renders no separator when a single section renders alone', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='id'
        columnLabel='ID'
        hasSettings
        isSortable={false}
        isStatic
      />,
    );

    expect(screen.queryByRole('separator')).toBeNull();
  });

  it('renders only the pin/hide section for a movable non-sortable column', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings={false}
        isSortable={false}
        isStatic={false}
      />,
    );

    expect(screen.getByText('Pin Left')).not.toBeNull();
    expect(screen.getByText('Pin Right')).not.toBeNull();
    expect(screen.getByText('Hide Column')).not.toBeNull();
    expect(screen.queryByText('Ascending')).toBeNull();
    expect(screen.queryByText('Manage Column')).toBeNull();
  });

  it('renders the Manage Column section when the column has settings', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='id'
        columnLabel='ID'
        hasSettings
        isSortable={false}
        isStatic
      />,
    );

    expect(screen.getByText('Manage Column')).not.toBeNull();
  });

  it.each([
    { rules: 0, shown: ['Reset Column Widths'] },
    { isSortable: true, rules: 1, shown: ['Ascending', 'Reset Column Widths'] },
    { isStatic: false, rules: 2, shown: ['Pin Left', 'Reset Column Widths'] },
    {
      hasSettings: true,
      rules: 1,
      shown: ['Reset Column Widths', 'Manage Column'],
    },
  ])(
    'draws $rules lines in the menu of a resizable static table with $shown',
    ({
      hasSettings = false,
      isSortable = false,
      isStatic = true,
      rules,
      shown,
    }) => {
      const { container } = render(
        <TablePresentationContext
          value={resolveTablePresentation({
            features: { resize: true },
            layout: 'static',
          })}
        >
          <TableHeaderActionsMenu
            columnKey='name'
            columnLabel='Name'
            hasSettings={hasSettings}
            isSortable={isSortable}
            isStatic={isStatic}
          />
        </TablePresentationContext>,
      );

      for (const label of shown) {
        expect(screen.getByText(label)).not.toBeNull();
      }
      expect(container.querySelectorAll('hr')).toHaveLength(rules);
    },
  );

  it('forwards closeMenu to the section subcomponents', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings={false}
        isSortable
        isStatic
      />,
    );

    fireEvent.click(screen.getByText('Ascending'));

    expect(mockCloseMenu).toHaveBeenCalled();
  });

  it('passes a column-labeled ariaLabel/label to TableActionsPopover', () => {
    render(
      <TableHeaderActionsMenu
        columnKey='name'
        columnLabel='Name'
        hasSettings
        isSortable
        isStatic={false}
      />,
    );

    expect(MockTableActionsPopover).toHaveBeenCalledWith(
      expect.objectContaining({
        ariaLabel: 'Name column actions',
        label: 'Name column actions',
      }),
      undefined,
    );
  });

  describe('grouping section', () => {
    it('offers no grouping commands when the route did not declare the capability', () => {
      render(
        <TableHeaderActionsMenu
          columnKey='name'
          columnLabel='Name'
          hasSettings
          isSortable
          isStatic={false}
        />,
      );

      expect(screen.queryByText('Group by This')).toBeNull();
      expect(screen.queryByText('Clear Grouping')).toBeNull();
    });

    it('offers them when the route declared it', () => {
      isGroupingEnabledRef.current = true;

      render(
        <TableHeaderActionsMenu
          columnKey='name'
          columnLabel='Name'
          hasSettings
          isSortable
          isStatic={false}
        />,
      );

      expect(screen.getByText('Group by This')).not.toBeNull();
      expect(screen.getByText('Clear Grouping')).not.toBeNull();
    });

    it('separates the grouping section from the ones around it', () => {
      isGroupingEnabledRef.current = true;

      render(
        <TableHeaderActionsMenu
          columnKey='name'
          columnLabel='Name'
          hasSettings
          isSortable
          isStatic={false}
        />,
      );

      expect(screen.getAllByRole('separator')).toHaveLength(5);
    });

    it('adds the aggregation-mode block only once a capability is resolved', () => {
      isGroupingEnabledRef.current = true;
      groupingKeysRef.current = ['region'];
      capabilityRef.current = {
        aggregates: ['count', 'sum'],
        canGroup: false,
        column: 'name',
        periods: [],
        refusal: 'too-many-distinct',
        role: 'fact',
        typeName: 'numeric',
      };

      render(
        <TableHeaderActionsMenu
          columnKey='name'
          columnLabel='Name'
          hasSettings
          isSortable
          isStatic={false}
        />,
      );

      expect(screen.getByText('Sum')).not.toBeNull();
      expect(screen.getByText('Count')).not.toBeNull();
      expect(screen.getByText('No Aggregate')).not.toBeNull();
      expect(screen.getAllByRole('separator')).toHaveLength(6);
    });

    it('drops only the aggregation block once the column becomes a group key', () => {
      isGroupingEnabledRef.current = true;
      capabilityRef.current = {
        aggregates: ['count', 'sum'],
        canGroup: false,
        column: 'name',
        periods: [],
        refusal: 'too-many-distinct',
        role: 'fact',
        typeName: 'numeric',
      };
      groupingKeysRef.current = ['name'];

      render(
        <TableHeaderActionsMenu
          columnKey='name'
          columnLabel='Name'
          hasSettings
          isSortable
          isStatic={false}
        />,
      );

      for (const label of [
        'Ascending',
        'Descending',
        'Clear Sorting',
        'Group by This',
        'Clear Grouping',
        'Expand All Groups',
        'Collapse All Groups',
        'Pin Left',
        'Pin Right',
        'Clear Pinning',
        'Hide Column',
        'Manage Column',
      ]) {
        expect(screen.getByText(label)).not.toBeNull();
      }

      expect(screen.queryByText('Sum')).toBeNull();
      expect(screen.queryByText('Count')).toBeNull();
      expect(screen.queryByText('No Aggregate')).toBeNull();
      expect(screen.getAllByRole('separator')).toHaveLength(5);
    });

    it('renders a trigger for a locked column that has nothing else to offer', () => {
      isGroupingEnabledRef.current = true;

      render(
        <TableHeaderActionsMenu
          columnKey='id'
          columnLabel='ID'
          hasSettings={false}
          isSortable={false}
          isStatic
        />,
      );

      expect(screen.getByText('Group by This')).not.toBeNull();
      expect(screen.getAllByRole('separator')).toHaveLength(1);
      expect(screen.queryByText('Pin Left')).toBeNull();
      expect(screen.queryByText('Manage Column')).toBeNull();
    });
  });
});

const LAYOUT_ITEMS = ['Pin Left', 'Pin Right', 'Clear Pinning', 'Hide Column'];

type RenderGroupedMenuArgs = {
  readonly columnKey: string;
  readonly columnLabel: string;
};

const renderGroupedMenu = ({
  columnKey,
  columnLabel,
}: RenderGroupedMenuArgs) => {
  isGroupingEnabledRef.current = true;

  render(
    <TableHeaderActionsMenu
      columnKey={columnKey as never}
      columnLabel={columnLabel}
      hasSettings
      isSortable
      isStatic={false}
      pinSide='left'
    />,
  );

  return LAYOUT_ITEMS.map((item) => getMenuButton(item).disabled);
};

describe('the layout actions a grouped column cannot take', () => {
  it('refuses pin and hide on a group key, and offers the per-column ungroup', () => {
    groupingKeysRef.current = ['name'];

    expect(
      renderGroupedMenu({ columnKey: 'name', columnLabel: 'Name' }),
    ).toStrictEqual([true, true, true, true]);
    expect(getMenuButton('Remove This Group').disabled).toBe(false);
  });

  it('leaves every layout action open on a measure', () => {
    groupingKeysRef.current = ['region'];
    columnsRef.current = [{ key: 'amount', label: 'Amount' }];

    expect(
      renderGroupedMenu({ columnKey: 'amount:sum', columnLabel: 'Sum' }),
    ).toStrictEqual([false, false, false, false]);
  });

  it('leaves an ungrouped column’s menu exactly as it was', () => {
    groupingKeysRef.current = ['region'];

    expect(
      renderGroupedMenu({ columnKey: 'name', columnLabel: 'Name' }),
    ).toStrictEqual([false, false, false, false]);
    expect(getMenuButton('Remove This Group').disabled).toBe(true);
  });
});
