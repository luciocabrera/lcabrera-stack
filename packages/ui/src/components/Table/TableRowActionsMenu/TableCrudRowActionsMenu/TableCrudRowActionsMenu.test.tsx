// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableCrudRowActionsMenuProps } from './TableCrudRowActionsMenu.types';

import { TableCrudRowActionsMenu } from './TableCrudRowActionsMenu.component';

type MockTableActionsPopoverProps = {
  readonly ariaLabel: string;
  readonly children: (args: {
    readonly closeMenu: () => void;
    readonly isPlaced: boolean;
  }) => ReactNode;
};

const { deletePath, useGetTableTitleSingularMock } = vi.hoisted(() => ({
  deletePath: { current: '/_action/delete' as string | undefined },
  useGetTableTitleSingularMock: vi.fn(),
}));

vi.mock('../../contexts/TableConfig/meta/selectors', () => ({
  useGetTableDeleteActionPath: () => deletePath.current,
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
      {children({ closeMenu: () => void 0, isPlaced: true })}
    </fieldset>
  ),
}));

type RenderMenuArgs = Partial<
  Pick<TableCrudRowActionsMenuProps, 'crud' | 'rowActions'>
> & {
  readonly entry?: string;
  readonly onDeleted?: (form: FormData) => void;
};

const renderMenu = ({
  crud = { delete: true, read: false, update: false },
  entry = '/',
  onDeleted,
  rowActions,
}: RenderMenuArgs = {}) => {
  const element = (
    <TableCrudRowActionsMenu
      crud={crud}
      isLoadingState={false}
      rowActions={rowActions}
      rowId='7'
      rowLabel='Oak'
    />
  );
  const router = createMemoryRouter(
    [
      { children: [{ path: 'view/:id' }], element, path: '/' },
      {
        action: async ({ request }) => {
          onDeleted?.(await request.formData());

          return {};
        },
        path: '/_action/delete',
      },
    ],
    { initialEntries: [entry] },
  );

  render(<RouterProvider router={router} />);

  return router;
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
    useGetTableTitleSingularMock.mockReturnValueOnce(title);
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(false);
    renderMenu();

    expect(
      screen.getByRole('group', { name: 'Row actions: Oak' }),
    ).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: `Delete ${name}` }));

    expect(confirm).toHaveBeenCalledWith(
      `Are you sure you want to delete ${question}`,
    );
  });

  it('sends the row to the delete route once it is confirmed', async () => {
    const onDeleted = vi.fn<(form: FormData) => void>();
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    renderMenu({ onDeleted });

    fireEvent.click(screen.getByRole('button', { name: 'Delete Record' }));

    await waitFor(() => {
      expect(onDeleted).toHaveBeenCalledOnce();
    });
    expect(
      Object.fromEntries(onDeleted.mock.calls.flatMap(([form]) => [...form])),
    ).toEqual({ id: '7', intent: 'delete' });
  });

  it('asks nothing when there is no route to delete with', () => {
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    deletePath.current = undefined;
    renderMenu();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Record' }));

    expect(confirm).not.toHaveBeenCalled();
    deletePath.current = '/_action/delete';
  });

  it.each([
    {
      crud: { isNested: true, read: true },
      isKept: true,
      search: '?sorting=a',
    },
    { crud: { read: true }, isKept: false, search: '' },
  ])(
    'opens a row with the search string and the scroll position kept: $isKept',
    async ({ crud, isKept, search }) => {
      const router = renderMenu({ crud, entry: '/?sorting=a' });

      fireEvent.click(screen.getByRole('link', { name: 'View Record' }));

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/view/7');
      });
      expect(router.state.location.search).toBe(search);
      expect(router.state.preventScrollReset).toBe(isKept);
    },
  );

  it('puts the declared actions between the record links and the delete', () => {
    renderMenu({
      crud: { delete: true, read: true, update: true },
      rowActions: [{ id: 'print', label: 'Print', onSelect: vi.fn() }],
    });

    expect(
      [...screen.getByRole('group').querySelectorAll('a, button')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual(['View Record', 'Edit Record', 'Print', 'Delete Record']);
    expect(
      screen.getByRole('link', { name: 'Edit Record' }).getAttribute('href'),
    ).toBe('/edit/7');
  });

  it('shows the one action left as a button when the table declares actions', () => {
    renderMenu({ crud: { read: true }, rowActions: [] });

    expect(screen.queryByRole('group')).toBeNull();
    expect(
      screen
        .getByRole('link', { name: 'View Record: Oak' })
        .getAttribute('href'),
    ).toBe('/view/7');
  });
});
