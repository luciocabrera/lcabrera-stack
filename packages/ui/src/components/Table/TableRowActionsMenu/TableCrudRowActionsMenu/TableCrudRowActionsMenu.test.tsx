// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableCrudRowActionsMenu } from './TableCrudRowActionsMenu.component';

type MockTableActionsPopoverProps = {
  readonly ariaLabel: string;
  readonly children: (args: { readonly closeMenu: () => void }) => ReactNode;
};

const { useGetTableTitleSingularMock } = vi.hoisted(() => ({
  useGetTableTitleSingularMock: vi.fn(),
}));

vi.mock('../../contexts/TableConfig/meta/selectors', () => ({
  useGetTableDeleteActionPath: () => '/_action/delete',
  useGetTableTitleSingular: useGetTableTitleSingularMock,
}));

vi.mock('#ui/components/Table/TableActionsPopover', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('#ui/components/Table/TableActionsPopover')
  >()),
  TableActionsPopover: ({
    ariaLabel,
    children,
  }: MockTableActionsPopoverProps) => (
    <fieldset aria-label={ariaLabel}>
      {children({ closeMenu: () => void 0 })}
    </fieldset>
  ),
}));

const DeletableRowMenu = () => (
  <TableCrudRowActionsMenu
    crud={{ delete: true, read: false, update: false }}
    isLoadingState={false}
    rowId='7'
  />
);

const renderMenu = () => {
  const Stub = createRoutesStub([{ Component: DeletableRowMenu, path: '/' }]);

  return render(<Stub />);
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('TableCrudRowActionsMenu', () => {
  it.each([
    { name: 'Order', question: 'this order?', title: 'Order' },
    { name: 'Record', question: 'this record?', title: undefined },
  ])('asks before deleting a $name', ({ name, question, title }) => {
    useGetTableTitleSingularMock.mockReturnValue(title);
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(false);
    renderMenu();

    expect(screen.getByRole('group', { name: 'Row actions' })).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: `Delete ${name}` }));

    expect(confirm).toHaveBeenCalledWith(
      `Are you sure you want to delete ${question}`,
    );
  });
});
