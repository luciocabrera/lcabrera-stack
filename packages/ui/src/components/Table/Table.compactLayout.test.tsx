// @vitest-environment jsdom
/**
 * What a table that opts into cards puts in the document.
 * jsdom evaluates no container query, so the declarations of the narrow container are read from the compiled StyleX rules, and what a browser makes of them is asserted by `e2e/table-cards.spec.ts` in the showcase.
 */

import type { ReactElement } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderRouteStub } from '#ui/utils/tests/renderRouteStub.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type {
  ColumnPinningState,
  TableColumn,
  TableProps,
} from './Table.types';

import { Table } from './Table.component';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type Order = {
  readonly amount: number;
  readonly id: string;
  readonly name: string;
  readonly state: string;
};

type ReadNarrowArgs = {
  readonly element: HTMLElement;
  readonly property: string;
};

type RenderOrdersArgs = {
  readonly columns?: readonly TableColumn<Order>[];
  readonly footer?: string;
  readonly hasColumnMenu?: boolean;
  readonly isLoading?: boolean;
  readonly rows?: readonly Order[];
};

const NARROW = '@container table-cards (width < 40rem)';

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    [
      '/src/components/Table/**/*.stylex.ts',
      '!/src/components/Table/**/*.fixtures.stylex.ts',
    ],
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const ROWS: readonly Order[] = [
  { amount: 20, id: 'a', name: 'Beta', state: 'Open' },
  { amount: 10, id: 'b', name: 'Alpha', state: 'Done' },
  { amount: 30, id: 'c', name: 'Gamma', state: 'Open' },
];

const COLUMNS: readonly TableColumn<Order>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { align: 'end', dataType: 'number', key: 'amount', label: 'Amount' },
  {
    compact: 'title',
    key: 'name',
    label: 'Name',
    render: ({ name }) => <a href={`/orders/${name}`}>{name}</a>,
  },
  { cell: { kind: 'text' }, compact: 'title', key: 'state', label: 'State' },
  {
    key: 'actions',
    label: 'Actions',
    minWidth: 40,
    render: ({ name }) => <button type='button'>Open {name}</button>,
  },
];

const orders = ({
  columns = COLUMNS,
  footer,
  hasColumnMenu = true,
  isLoading,
  rows = ROWS,
}: RenderOrdersArgs = {}) => (
  <Table
    columns={columns}
    compactLayout='cards'
    features={{ columnMenu: hasColumnMenu }}
    footer={footer}
    isLoading={isLoading}
    layout='static'
    response={rows}
    title='Orders'
  />
);

const only = (selector: string) => {
  const [element, ...others] = document.querySelectorAll<HTMLElement>(selector);

  if (element === undefined || others.length > 0)
    throw new Error(`${selector} matches ${others.length} others`);

  return element;
};

const cellOf = (key: string) =>
  only(`tbody tr:first-child [data-column-key="${key}"]`);

const narrow = ({ element, property }: ReadNarrowArgs) =>
  read({ condition: NARROW, element, property });

const names = () => screen.getAllByRole('link').map((link) => link.textContent);

const sortSelect = () =>
  screen.getByRole<HTMLSelectElement>('combobox', { name: 'Sort by' });

const directionIcon = () =>
  screen.getByRole('button', { name: /^Sort direction/u }).querySelector('svg')
    ?.outerHTML;

const pick = (value: string) => {
  fireEvent.change(sortSelect(), { target: { value } });
};

const renderInLayout = async (tree: ReactElement) => {
  await act(async () => {
    renderRouteStub(() => <NotificationProvider>{tree}</NotificationProvider>);
    await Promise.resolve();
  });
};

afterEach(cleanup);

describe('a static table with cards', () => {
  it('states the roles its display would drop, once per row of data', () => {
    render(orders({ footer: 'Three orders' }));

    const table = screen.getByRole('table', { name: 'Orders' });
    const [, body, foot] = within(table).getAllByRole('rowgroup');

    expect(body?.getAttribute('role')).toBe('rowgroup');
    expect(foot?.getAttribute('role')).toBe('rowgroup');
    expect(body?.querySelectorAll(':scope tr[role="row"]')).toHaveLength(
      ROWS.length,
    );
    expect(body?.querySelectorAll(':scope td[role="cell"]')).toHaveLength(
      ROWS.length * COLUMNS.length,
    );
    expect(
      foot?.querySelector(':scope tr[role="row"] > td[role="cell"]'),
    ).toBeTruthy();
  });

  it('states them for a body with no rows too', () => {
    render(orders({ rows: [] }));

    expect(only('tbody').getAttribute('role')).toBe('rowgroup');
    expect(only('tbody > tr').getAttribute('role')).toBe('row');
    expect(only('tbody td').getAttribute('role')).toBe('cell');
    expect(narrow({ element: only('tbody > tr'), property: 'display' })).toBe(
      'block',
    );
    expect(narrow({ element: only('tbody td'), property: 'display' })).toBe(
      'block',
    );
  });

  it('shows a label beside the value of a field, and nowhere else', () => {
    render(orders());

    expect(
      screen
        .getAllByTestId('table-card-label')
        .map((label) => [label.textContent, label.parentElement]),
    ).toStrictEqual(
      [...document.querySelectorAll('[data-column-key="amount"]')].map(
        (cell) => ['Amount', cell],
      ),
    );

    const label = only(
      'tbody tr:first-child [data-column-key="amount"] [data-testid="table-card-label"]',
    );

    expect(read({ element: label, property: 'display' })).toBe('none');
    expect(narrow({ element: label, property: 'display' })).toBe('block');
  });

  it('leaves the content of the actions as the column renders it', () => {
    render(orders());

    expect(cellOf('actions').firstElementChild?.tagName).toBe('BUTTON');
  });

  it('puts the first title at the start, the next beside the actions and the fields under them', () => {
    render(orders());

    const places = ['name', 'state', 'actions', 'amount'].map((key) =>
      narrow({ element: cellOf(key), property: 'order' }),
    );

    expect(places).toStrictEqual(['0', '1', '2', '3']);
    expect(narrow({ element: cellOf('name'), property: 'flex-grow' })).toBe(
      '1',
    );
    expect(
      narrow({ element: cellOf('state'), property: 'flex-grow' }),
    ).toBeUndefined();
    expect(narrow({ element: cellOf('amount'), property: 'flex-basis' })).toBe(
      '100%',
    );
    expect(narrow({ element: cellOf('id'), property: 'display' })).toBe('none');
    expect(narrow({ element: cellOf('actions'), property: 'min-width' })).toBe(
      'min(40px, 100%)',
    );
  });

  it('gives the first field the row of the actions when no column is a title', () => {
    render(
      orders({
        columns: COLUMNS.map((column) =>
          column.compact === 'title'
            ? { ...column, compact: undefined }
            : column,
        ),
      }),
    );

    expect(narrow({ element: cellOf('amount'), property: 'order' })).toBe('0');
    expect(narrow({ element: cellOf('amount'), property: 'flex-basis' })).toBe(
      '6rem',
    );
    expect(narrow({ element: cellOf('name'), property: 'order' })).toBe('3');
    expect(screen.getAllByTestId('table-card-label')).toHaveLength(
      ROWS.length * 3,
    );
  });

  it('drops the widths, the stripes and the lines of a row in the narrow container', () => {
    render(orders());

    const cell = cellOf('amount');
    const row = only('tbody tr:first-child');

    expect(
      ['max-width', 'min-width', 'width', 'padding-inline'].map((property) =>
        narrow({ element: cell, property }),
      ),
    ).toStrictEqual(['100%', '0', 'auto', '0']);
    expect(narrow({ element: row, property: 'height' })).toBe('auto');
    expect(narrow({ element: row, property: 'display' })).toBe('flex');
    expect(narrow({ element: row, property: 'background-color' })).toBe(
      read({ element: row, property: 'background-color' }),
    );
    expect(narrow({ element: only('table'), property: 'display' })).toBe(
      'block',
    );
    expect(narrow({ element: only('thead'), property: 'display' })).toBe(
      'none',
    );
  });

  it('leaves the row of the header alone', () => {
    render(orders());

    expect(
      narrow({ element: only('thead tr'), property: 'display' }),
    ).toBeUndefined();
  });

  it('lets the text of a default cell and of a text renderer wrap', () => {
    render(orders());

    for (const text of [screen.getByText('20'), screen.getAllByText('Open')[0]])
      expect(
        narrow({ element: text as HTMLElement, property: 'white-space' }),
      ).toBe('normal');
  });

  it('measures its own scroll box, under a name no other container has', () => {
    render(orders());

    const container = screen.getByTestId('table-scroll-container');

    expect(read({ element: container, property: 'container-type' })).toBe(
      'inline-size',
    );
    expect(read({ element: container, property: 'container-name' })).toBe(
      'table-cards',
    );
  });

  it('hydrates the server markup without changing it', async () => {
    const tree = orders({ footer: 'Three orders' });
    const container = renderServerMarkup(tree);
    const markup = container.cloneNode(true) as HTMLElement;
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(
      markup.querySelector(':scope [data-testid="table-cards-sort"]'),
    ).toBeTruthy();
    expect(
      [
        ...markup.querySelectorAll<HTMLOptionElement>(
          ':scope option[selected]',
        ),
      ].map(({ value }) => value),
    ).toStrictEqual(['']);
    expect(container.isEqualNode(markup)).toBe(true);
    expect(onRecoverableError).not.toHaveBeenCalled();
    unmount();
  });

  it('is not offered to the virtual layout', () => {
    type Props = TableProps<Order, readonly Order[]>;

    expectTypeOf<
      Extract<Props, { readonly layout: 'static' }>['compactLayout']
    >().toEqualTypeOf<'cards' | 'none' | undefined>();
    expectTypeOf<{
      readonly columns: readonly TableColumn<Order>[];
      readonly compactLayout: 'cards';
      readonly layout: 'virtual';
      readonly response: readonly Order[];
    }>().not.toExtend<Props>();
  });
});

describe('a pinned column in a card', () => {
  it.each(['left', 'right'] as const)(
    'loses its %s offset, shadow and background',
    async (side) => {
      const pinning: ColumnPinningState<Order> = {
        left: [],
        right: [],
        [side]: ['amount'],
      };

      await renderInLayout(
        <TableLayout<Order, readonly Order[]>
          columnsState={{
            ...createEmptyColumnsState({ columns: [...COLUMNS].slice(0, 4) }),
            columnPinning: pinning,
          }}
          compactLayout='cards'
          dataPromise={Promise.resolve(ROWS)}
          layout='static'
          metaState={{}}
        />,
      );

      const cell = cellOf('amount');

      expect(
        [side, 'z-index', 'box-shadow', 'background-color'].map((property) =>
          narrow({ element: cell, property }),
        ),
      ).toStrictEqual(['auto', 'auto', 'none', 'transparent']);
      expect(read({ element: cell, property: side })).toBe('0px');
    },
  );
});

describe('the sort of a table with cards', () => {
  it('sorts by the picked column, turns the direction and clears it', () => {
    render(orders());

    expect(names()).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Sort direction: Ascending',
      }).disabled,
    ).toBe(true);

    pick('name');
    expect(names()).toStrictEqual(['Alpha', 'Beta', 'Gamma']);
    expect(sortSelect().value).toBe('name');

    const ascendingIcon = directionIcon();

    fireEvent.click(
      screen.getByRole('button', { name: 'Sort direction: Ascending' }),
    );
    expect(names()).toStrictEqual(['Gamma', 'Beta', 'Alpha']);
    expect(ascendingIcon).toBeTruthy();
    expect(directionIcon()).not.toBe(ascendingIcon);

    pick('amount');
    expect(names()).toStrictEqual(['Alpha', 'Beta', 'Gamma']);

    fireEvent.click(
      screen.getByRole('button', { name: 'Sort direction: Ascending' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Sort direction: Descending' }),
    );
    expect(names()).toStrictEqual(['Alpha', 'Beta', 'Gamma']);

    pick('');
    expect(names()).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
    expect(sortSelect().value).toBe('');
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Sort direction: Ascending',
      }).disabled,
    ).toBe(true);
  });

  it('does nothing when the empty choice is picked with no sort to clear', () => {
    render(orders());

    pick('');

    expect(names()).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
  });

  it('offers each sortable column, hidden in the card or not, and never the actions', () => {
    render(orders());

    expect(
      [...sortSelect().options].map(({ label, value }) => [value, label]),
    ).toStrictEqual([
      ['', 'None'],
      ['id', 'Id'],
      ['amount', 'Amount'],
      ['name', 'Name'],
      ['state', 'State'],
    ]);
  });

  it('is displayed in the narrow container only', () => {
    render(orders());

    const sort = screen.getByTestId('table-cards-sort');

    expect(read({ element: sort, property: 'display' })).toBe('none');
    expect(narrow({ element: sort, property: 'display' })).toBe('flex');
  });

  it.each([
    { kind: 'has no column menu', props: { hasColumnMenu: false } },
    {
      kind: 'has no sortable column',
      props: {
        columns: COLUMNS.map((column) => ({ ...column, isSortable: false })),
      },
    },
  ])('is left out of a table that $kind', ({ props }) => {
    render(orders(props));

    expect(screen.queryByTestId('table-cards-sort')).toBeNull();
  });
});

describe('TableLayout with cards', () => {
  it('shows cards for the rows and for the placeholders before them', async () => {
    const { promise, resolve } = Promise.withResolvers<readonly Order[]>();

    await renderInLayout(
      <TableLayout<Order, readonly Order[]>
        columnsState={createEmptyColumnsState({ columns: [...COLUMNS] })}
        compactLayout='cards'
        dataPromise={promise}
        features={{ columnMenu: true }}
        layout='static'
        metaState={{ placeholderRowCount: 2 }}
      />,
    );

    expect(screen.getAllByTestId('table-card-label')).toHaveLength(2);
    expect(screen.getByTestId('table-cards-sort')).toBeTruthy();

    await act(async () => {
      resolve(ROWS);
      await promise;
    });

    expect(screen.getAllByTestId('table-card-label')).toHaveLength(ROWS.length);
    expect(names()).toStrictEqual(['Beta', 'Alpha', 'Gamma']);
    expect(screen.getByTestId('table-cards-sort')).toBeTruthy();
  });
});
