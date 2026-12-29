// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableCrudConfig, TableRowAction } from '../Table.types';

import { TableRowActionsMenu } from './TableRowActionsMenu.component';

const { crud } = vi.hoisted(() => ({
  crud: { current: undefined as TableCrudConfig | undefined },
}));

vi.mock('#ui/components/Table/contexts/TableWrapper', () => ({
  useTableContainerRef: () => ({ current: undefined }),
}));

vi.mock('../contexts/TableConfig/columns/selectors', () => ({
  useGetColumns: () => [{ isPrimaryKey: true, key: 'id', label: 'Id' }],
}));

vi.mock('../contexts/TableConfig/meta/selectors', () => ({
  useGetTableCrud: () => crud.current,
  useGetTableDeleteActionPath: () => '/_action/delete',
  useGetTableTitleSingular: () => 'Order',
}));

const PRINT: TableRowAction = {
  id: 'print',
  label: 'Print',
  onSelect: vi.fn(),
};

const renderMenu = (rowActions?: readonly TableRowAction[]) => {
  const element = (
    <TableRowActionsMenu
      customActions={<i>Own</i>}
      row={{ id: '7' }}
      rowActions={rowActions}
    />
  );

  return render(
    <RouterProvider router={createMemoryRouter([{ element, path: '/' }])} />,
  );
};

afterEach(() => {
  cleanup();
  crud.current = undefined;
});

describe('TableRowActionsMenu', () => {
  it('shows only the nodes of the app when nothing is declared', () => {
    renderMenu();

    expect(screen.getByText('Own')).toBeDefined();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    { config: { read: true }, rowActions: undefined, title: 'crud' },
    { config: undefined, rowActions: [PRINT], title: 'declared actions' },
  ])('shows the menu of the row for $title', ({ config, rowActions }) => {
    crud.current = config;
    renderMenu(rowActions);

    expect(
      screen.getByRole('button', { name: 'Row actions: 7' }),
    ).toBeDefined();
  });
});
