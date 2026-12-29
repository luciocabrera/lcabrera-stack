// @vitest-environment jsdom
/**
 * The row actions an app declares, in a whole table.
 * jsdom has no popover, so opening one is stood in for here; the place of the menu and of a button on a card is asserted by `e2e/table-row-actions.spec.ts` in the showcase.
 */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TableColumn, TableRowAction } from './Table.types';

import { Table } from './Table.component';

const { openMenus } = vi.hoisted(() => ({ openMenus: new Set<unknown>() }));

vi.mock('./TableActionsPopover/utils/getIsPopoverOpen.util', () => ({
  getIsPopoverOpen: (element: unknown) => openMenus.has(element),
}));

type OpenArgs = Partial<Pick<TableColumn<Row>, 'render' | 'rowLabel'>> & {
  readonly actions: readonly TableRowAction[];
};

type Row = { readonly id: string };

const PRINT: TableRowAction = {
  id: 'print',
  label: 'Print',
  onSelect: vi.fn(),
};

const OPEN: TableRowAction = { id: 'open', label: 'Open', to: '/orders/7' };

const LOCKED: TableRowAction = {
  disabledReason: 'Already paid',
  id: 'remove',
  isDanger: true,
  label: 'Remove',
  onSelect: vi.fn(),
};

const setup = async ({ actions, ...rest }: OpenArgs) => {
  const element = (
    <Table
      columns={[
        { key: 'id', label: 'Id' },
        {
          key: 'actions',
          label: 'Actions',
          rowActions: () => actions,
          ...rest,
        },
      ]}
      layout='static'
      response={[{ id: 'Oak' }]}
      title='Items'
    />
  );

  await act(async () =>
    render(
      <RouterProvider router={createMemoryRouter([{ element, path: '*' }])} />,
    ),
  );
};

const openMenu = async () => {
  const trigger = screen.getByRole('button', { name: 'Row actions: Oak' });

  await act(async () => {
    fireEvent.click(trigger);
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });

  return trigger;
};

beforeEach(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover(this: HTMLElement) {
      openMenus.delete(this);
      this.style.removeProperty('display');
    },
    showPopover(this: HTMLElement) {
      openMenus.add(this);
      this.style.display = 'block';
    },
  });
});

afterEach(() => {
  cleanup();
  openMenus.clear();
  vi.clearAllMocks();
});

describe('Table with declared row actions', () => {
  it('shows one action as a button that names its row', async () => {
    await setup({ actions: [PRINT, { ...OPEN, isHidden: true }] });

    fireEvent.click(screen.getByRole('button', { name: 'Print: Oak' }));

    expect(PRINT.onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: /^Row actions/ })).toBeNull();
  });

  it('shows one action with an address as a link', async () => {
    await setup({ actions: [OPEN] });

    expect(
      screen.getByRole('link', { name: 'Open: Oak' }).getAttribute('href'),
    ).toBe('/orders/7');
  });

  it('never marks a link as the current page', async () => {
    await setup({ actions: [{ ...OPEN, to: '?item=7' }] });

    expect(
      screen
        .getByRole('link', { name: 'Open: Oak' })
        .hasAttribute('aria-current'),
    ).toBe(false);
  });

  it('leaves the cell empty when nothing can be done with the row', async () => {
    await setup({ actions: [{ ...PRINT, isHidden: true }] });

    expect(
      document.querySelector('td[data-column-key="actions"]')?.textContent,
    ).toBe('');
  });

  it('uses the name the app gives, and none for an unnamed row', async () => {
    await setup({ actions: [PRINT], rowLabel: () => 'Oak chair' });
    expect(
      screen.getByRole('button', { name: 'Print: Oak chair' }),
    ).toBeDefined();
    cleanup();

    await setup({ actions: [PRINT], rowLabel: () => '' });
    expect(screen.getByRole('button', { name: 'Print' })).toBeDefined();
    cleanup();

    await setup({ actions: [PRINT, OPEN], rowLabel: () => '' });
    expect(screen.getByRole('button', { name: 'Row actions' })).toBeDefined();
  });

  it('puts two actions in the menu and moves between them by keyboard', async () => {
    await setup({ actions: [PRINT, OPEN] });
    const trigger = await openMenu();
    const print = screen.getByRole('button', { name: 'Print' });
    const open = screen.getByRole('link', { name: 'Open' });

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(print);

    fireEvent.keyDown(print, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(open);

    fireEvent.keyDown(open, { key: 'Tab' });
    expect(document.activeElement).toBe(open);
  });

  it('closes the menu before the action runs', async () => {
    const onSelect = vi.fn(() => {
      expect(openMenus.size).toBe(0);
    });
    await setup({ actions: [{ ...PRINT, onSelect } as TableRowAction, OPEN] });
    const trigger = await openMenu();

    fireEvent.click(screen.getByRole('button', { name: 'Print' }));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('says why an action is unavailable and does nothing with it', async () => {
    await setup({ actions: [PRINT, LOCKED] });
    await openMenu();
    const remove = screen.getByRole('button', {
      description: 'Already paid',
      name: 'Remove',
    });

    fireEvent.click(remove);

    expect(remove.getAttribute('aria-disabled')).toBe('true');
    expect(remove.hasAttribute('disabled')).toBe(false);
    expect(LOCKED.onSelect).not.toHaveBeenCalled();
    expect(openMenus.size).toBe(1);
  });

  it('says why a single action is unavailable, also when it has an address', async () => {
    await setup({ actions: [{ ...OPEN, disabledReason: 'Archived' }] });

    expect(screen.queryByRole('link')).toBeNull();
    expect(
      screen.getByRole('button', {
        description: 'Archived',
        name: 'Open: Oak',
      }),
    ).toBeDefined();
  });

  it('keeps the nodes an app renders under the actions of the menu', async () => {
    await setup({
      actions: [PRINT],
      render: () => <button type='button'>Own</button>,
    });
    await openMenu();

    expect(
      [...document.querySelectorAll('[popover] :is(a, button)')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual(['Print', 'Own']);
  });

  it('gives every item the room of an icon once one has it', async () => {
    await setup({
      actions: [{ ...PRINT, icon: <svg data-testid='icon' /> }, OPEN],
    });
    await openMenu();
    const boxOf = (name: string) =>
      screen.getByText(name).closest('a, button')?.children.length;

    expect(screen.getByTestId('icon')).toBeDefined();
    expect(boxOf('Open')).toBe(boxOf('Print'));
  });
});
