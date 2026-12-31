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
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { useGetNotifications } from '#ui/contexts/NotificationContext/selectors';
import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext/TranslationsContext.constants';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { tabSequence } from '#ui/utils/tests/tabSequence.util';

import type {
  ColumnPinningState,
  SortingState,
  TableColumn,
  TableProps,
} from './Table.types';

import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from './contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { tableCards } from './TableBase/tableCards.stylex';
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
  readonly density?: TableProps<Order, readonly Order[]>['density'];
  readonly footer?: string;
  readonly hasColumnMenu?: boolean;
  readonly isLoading?: boolean;
  readonly rows?: readonly Order[];
};

type RenderValueArgs = {
  readonly isLoading?: boolean;
  readonly value: unknown;
};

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
  density,
  footer,
  hasColumnMenu = true,
  isLoading,
  rows = ROWS,
}: RenderOrdersArgs = {}) => (
  <Table
    columns={columns}
    compactLayout='cards'
    density={density}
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
  read({ condition: tableCards.narrow, element, property });

const names = () => screen.getAllByRole('link').map((link) => link.textContent);

const sortSelect = () =>
  screen.getByRole<HTMLSelectElement>('combobox', { name: 'Sort by' });

const sortedLabels = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      'th[aria-sort="ascending"], th[aria-sort="descending"]',
    ),
  ].map(
    (header) =>
      header.querySelector(':scope [data-testid="table-header-label"]')
        ?.textContent,
  );

const directionIcon = () =>
  screen.getByRole('button', { name: /^Sort direction/u }).querySelector('svg')
    ?.outerHTML;

const pick = (value: string) => {
  fireEvent.change(sortSelect(), { target: { value } });
};

const displayOf = (key: string) =>
  narrow({ element: cellOf(key), property: 'display' });

const Notifications = () => (
  <output>
    {useGetNotifications()
      .map(({ message }) => message)
      .join('|')}
  </output>
);

const renderFirst = (row: Partial<Record<keyof Order, unknown>>) => {
  render(
    orders({
      rows: [{ ...ROWS[0], ...row } as Order],
    }),
  );
};

const renderInLayout = async (tree: ReactElement) => {
  await act(async () => {
    render(
      <RouterProvider
        router={createMemoryRouter([
          {
            element: <NotificationProvider>{tree}</NotificationProvider>,
            path: '/',
          },
          { action: () => ({ ok: true }), path: '/_action/persist-cookie' },
        ])}
      />,
    );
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

  it('is no tab stop itself, nor are its cells: Tab goes from one control to the next', () => {
    render(orders({ hasColumnMenu: false }));

    expect(tabSequence(document.body)).toStrictEqual(
      [...document.querySelectorAll('tbody tr')].flatMap((row) => [
        ...row.querySelectorAll(':scope a, :scope button'),
      ]),
    );
    expect(tabSequence(document.body)).toHaveLength(ROWS.length * 2);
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

  it('is offered to the static layout only, and its width to cards only', () => {
    type Props = TableProps<Order, readonly Order[]>;
    type Source = {
      readonly columns: readonly TableColumn<Order>[];
      readonly response: readonly Order[];
    };

    expectTypeOf<
      Extract<Props, { readonly layout: 'static' }>['compactBelow']
    >().toEqualTypeOf<'40rem' | '48rem' | '56rem' | '64rem' | undefined>();
    expectTypeOf<
      Source & { readonly compactLayout: 'cards'; readonly layout: 'static' }
    >().toExtend<Props>();
    expectTypeOf<
      Source & { readonly compactLayout: 'cards'; readonly layout: 'virtual' }
    >().not.toExtend<Props>();
    expectTypeOf<
      Source & { readonly compactBelow: '48rem'; readonly layout: 'static' }
    >().not.toExtend<Props>();
  });
});

describe('the width a table shows cards under', () => {
  it.each([
    { compactBelow: undefined, fontSize: '2.5rem' },
    { compactBelow: '40rem', fontSize: '2.5rem' },
    { compactBelow: '48rem', fontSize: '3rem' },
    { compactBelow: '56rem', fontSize: '3.5rem' },
    { compactBelow: '64rem', fontSize: '4rem' },
  ] as const)(
    'is sixteen times the font size of its container, for $compactBelow',
    async ({ compactBelow, fontSize }) => {
      await renderInLayout(
        <TableLayout<Order, readonly Order[]>
          columnsState={createEmptyColumnsState({ columns: [...COLUMNS] })}
          compactBelow={compactBelow}
          compactLayout='cards'
          dataPromise={Promise.resolve(ROWS)}
          features={{ columnMenu: true }}
          layout='static'
          metaState={{}}
        />,
      );

      expect(
        ['table-scroll-container', 'table', 'table-cards-sort'].map((id) =>
          read({ element: screen.getByTestId(id), property: 'font-size' }),
        ),
      ).toStrictEqual([fontSize, '1rem', '1rem']);
    },
  );
});

describe('a value on the whole width of a card', () => {
  it('comes after the fields, with a label only a screen reader gets', () => {
    render(
      orders({
        columns: COLUMNS.map((column) =>
          column.key === 'amount' || column.key === 'actions'
            ? { ...column, compact: 'full' }
            : column,
        ),
      }),
    );

    for (const key of ['amount', 'actions']) {
      expect(narrow({ element: cellOf(key), property: 'order' })).toBe('4');
      expect(narrow({ element: cellOf(key), property: 'flex-basis' })).toBe(
        '100%',
      );
    }

    const [label] = screen.getAllByText('Amount', {
      selector: '[data-testid="table-card-label"]',
    });

    if (label === undefined) throw new Error('No label is rendered.');

    expect(narrow({ element: label, property: 'display' })).toBe('block');
    expect(
      hasStylexStyle({ element: label, style: accessibility.visuallyHidden }),
    ).toBe(true);
  });
});

describe('a value a card has nothing to show for', () => {
  it.each([null, undefined, ''])(
    'is left out with its label, for %j',
    (value) => {
      renderFirst({ amount: value, state: value });

      expect(displayOf('amount')).toBe('none');
      expect(displayOf('state')).toBe('none');
      expect(screen.queryByTestId('table-card-label')).toBeNull();
      expect(read({ element: cellOf('amount'), property: 'display' })).toBe(
        'table-cell',
      );
    },
  );

  it.each([0, false])('is not %j', (value) => {
    renderFirst({ amount: value });

    expect(displayOf('amount')).toBe('flex');
    expect(screen.getByTestId('table-card-label').textContent).toBe('Amount');
  });

  describe.each([
    { name: 'an undeclared', real: 'a' },
    { dataType: 'boolean', name: 'a boolean', real: false },
    { dataType: 'currency', name: 'a currency', real: 0 },
    { dataType: 'date', name: 'a date', real: '2026-01-01' },
    { dataType: 'number', name: 'a number', real: 0 },
    { dataType: 'string', name: 'a string', real: 'a' },
  ] as const)('in $name column', ({ dataType, real }) => {
    describe.each([
      { cell: undefined, drawing: 'default drawing' },
      { cell: { kind: 'badge' }, drawing: 'badge' },
      { cell: { kind: 'delta' }, drawing: 'delta' },
      { cell: { kind: 'text' }, drawing: 'text' },
    ])('with the $drawing', ({ cell }) => {
      const renderValue = ({ isLoading, value }: RenderValueArgs) => {
        const column = { cell, dataType, label: 'Value' };

        render(
          orders({
            columns: [
              { ...column, compact: 'title', key: 'name' },
              { ...column, compact: 'title', key: 'state' },
              { ...column, key: 'amount' },
              { ...column, compact: 'full', key: 'id' },
            ],
            isLoading,
            rows: [
              { amount: value, id: value, name: value, state: value },
            ] as unknown as readonly Order[],
          }),
        );

        return ['name', 'state', 'amount', 'id'].map((key) => displayOf(key));
      };

      it.each([null, undefined, ''])(
        'leaves out all but the title, for %j',
        (value) => {
          expect(renderValue({ value })).toStrictEqual([
            'block',
            'none',
            'none',
            'none',
          ]);
          expect(read({ element: cellOf('amount'), property: 'display' })).toBe(
            'table-cell',
          );
        },
      );

      it('keeps a real value, and an empty one while it loads', () => {
        expect(renderValue({ value: real })).toStrictEqual([
          'block',
          'block',
          'flex',
          'block',
        ]);
        cleanup();
        expect(renderValue({ isLoading: true, value: null })).toStrictEqual([
          'block',
          'block',
          'flex',
          'block',
        ]);
      });
    });
  });

  it('still draws an empty boolean as an unticked box in the wide table', () => {
    render(
      orders({
        columns: [{ dataType: 'boolean', key: 'amount', label: 'Paid' }],
        rows: [{ ...ROWS[0], amount: null } as unknown as Order],
      }),
    );

    expect(
      screen.getByRole<HTMLInputElement>('checkbox', { name: 'Paid: No' })
        .checked,
    ).toBe(false);
  });

  it('leaves the first line to the actions when the field that leads is empty', () => {
    render(
      orders({
        columns: COLUMNS.map((column) => ({ ...column, compact: 'field' })),
        rows: [{ ...ROWS[0], id: '' } as Order],
      }),
    );

    expect(displayOf('id')).toBe('none');
    expect(narrow({ element: cellOf('actions'), property: 'order' })).toBe('2');
    expect(
      ['amount', 'name', 'state'].map((key) =>
        narrow({ element: cellOf(key), property: 'flex-basis' }),
      ),
    ).toStrictEqual(['100%', '100%', '100%']);
  });

  it('keeps a link its column renders for a row without a value', () => {
    render(
      orders({
        columns: [
          {
            key: 'state',
            label: 'State',
            render: ({ id }) => <a href={`/orders/${id}`}>Open</a>,
          },
        ],
        rows: [{ ...ROWS[0], state: '' } as Order],
      }),
    );

    expect(displayOf('state')).toBe('flex');
  });

  it('leaves out a column whose own render returns nothing', () => {
    render(
      orders({
        columns: [
          ...COLUMNS,
          {
            compact: 'full',
            key: 'note' as keyof Order,
            label: 'Note',
            render: () => null,
          },
        ],
        rows: ROWS.slice(0, 1),
      }),
    );

    expect(displayOf('note')).toBe('none');
  });

  it('keeps the title, which holds the first line open', () => {
    render(
      orders({
        columns: COLUMNS.map((column) =>
          column.key === 'name' ? { ...column, render: undefined } : column,
        ),
        rows: [{ amount: 1, id: 'a', name: '', state: 'Open' }],
      }),
    );

    expect(displayOf('name')).toBe('block');
  });

  it('keeps the lines of rows that are still loading', () => {
    render(
      orders({
        isLoading: true,
        rows: [{ ...ROWS[0], amount: undefined } as unknown as Order],
      }),
    );

    expect(displayOf('amount')).toBe('flex');
  });
});

describe('the first line of a card', () => {
  it('gives each part the same height to stand centred in, from the top', () => {
    render(orders());

    expect(
      narrow({
        element: only('tbody tr:first-child'),
        property: 'align-items',
      }),
    ).toBe('flex-start');
    expect(
      ['name', 'state', 'actions', 'amount'].map((key) => [
        narrow({ element: cellOf(key), property: 'min-height' }),
        narrow({ element: cellOf(key), property: 'align-content' }),
      ]),
    ).toStrictEqual([
      ['2rem', 'center'],
      ['2rem', 'center'],
      ['2rem', 'center'],
      [undefined, undefined],
    ]);
  });

  it('does so for the first field when no column is a title', () => {
    render(
      orders({
        columns: [
          { compact: 'full', key: 'id', label: 'Id' },
          { key: 'amount', label: 'Amount' },
        ],
      }),
    );

    expect(narrow({ element: cellOf('amount'), property: 'min-height' })).toBe(
      '2rem',
    );
    expect(
      narrow({ element: cellOf('id'), property: 'min-height' }),
    ).toBeUndefined();
  });
});

describe('the label of a field in a card', () => {
  it('shrinks with the card and lets a wide value go under it', () => {
    render(orders());

    const [label] = screen.getAllByTestId('table-card-label');

    if (label === undefined) throw new Error('No label is rendered.');

    expect(read({ element: label, property: 'width' })).toBe('min(7.5em,35%)');
    expect(narrow({ element: cellOf('amount'), property: 'flex-wrap' })).toBe(
      'wrap',
    );
  });

  it('is silent when the value names itself, as a tick box does', () => {
    render(
      orders({
        columns: [
          { dataType: 'boolean', key: 'amount', label: 'Paid' },
          { key: 'state', label: 'State' },
          {
            dataType: 'boolean',
            key: 'name',
            label: 'Own',
            render: ({ name }) => name,
          },
          {
            cell: { kind: 'text' },
            dataType: 'boolean',
            key: 'id',
            label: 'Drawn',
          },
        ],
        rows: ROWS.slice(0, 1),
      }),
    );

    expect(
      screen
        .getAllByTestId('table-card-label')
        .map((label) => [label.textContent, label.getAttribute('aria-hidden')]),
    ).toStrictEqual([
      ['Paid', 'true'],
      ['State', null],
      ['Own', null],
      ['Drawn', null],
    ]);
    expect(screen.getByRole('checkbox', { name: 'Paid: Yes' })).toBeTruthy();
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

  it.each([
    {
      first: 'name',
      left: ['Amount', 'Name'],
      picked: 'name',
      title: 'replaces',
    },
    { first: 'amount', left: ['Amount'], picked: '', title: 'removes' },
  ])(
    '$title only the first key of a longer sort when "$picked" is picked',
    async ({ first, left, picked }) => {
      const { promise, resolve } = Promise.withResolvers<readonly Order[]>();
      const sorting: SortingState<Order> = [
        { columnKey: 'state', direction: 'asc' },
        { columnKey: 'amount', direction: 'desc' },
      ];

      await renderInLayout(
        <TableLayout<Order, readonly Order[]>
          columnsState={{
            ...createEmptyColumnsState({ columns: [...COLUMNS] }),
            sorting,
          }}
          compactLayout='cards'
          dataPromise={promise}
          features={{ columnMenu: true }}
          layout='static'
          metaState={{}}
        />,
      );

      await act(async () => {
        resolve(ROWS);
        await promise;
      });

      expect(sortedLabels()).toStrictEqual(['Amount', 'State']);
      expect(sortSelect().value).toBe('state');

      await act(async () => {
        pick(picked);
        await Promise.resolve();
      });

      expect(sortSelect().value).toBe(first);
      expect(sortedLabels()).toStrictEqual(left);
    },
  );

  it('sorts by the sort value of the picked column', () => {
    render(
      orders({
        columns: COLUMNS.map((column) =>
          column.key === 'name'
            ? { ...column, sortValue: ({ amount }) => -amount }
            : column,
        ),
      }),
    );

    pick('name');

    expect(names()).toStrictEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('saves each change of the sort once and shows no message', () => {
    const persistence = {
      columnSizing: vi.fn(),
      tableSearch: vi.fn(),
      tableSearchChange: vi.fn(),
      tableState: vi.fn(),
      uiFlags: vi.fn(),
    };

    render(
      <NotificationProvider>
        <TablePersistenceContext value={persistence}>
          <TableConfigProvider<Order>
            columnsState={{
              ...createEmptyColumnsState({ columns: [...COLUMNS] }),
              sorting: [{ columnKey: 'state', direction: 'asc' }],
            }}
            metaState={{ persistenceKey: 'orders' }}
          >
            <TableFocusProvider>
              <TableOwnStackContext value>{orders()}</TableOwnStackContext>
            </TableFocusProvider>
          </TableConfigProvider>
        </TablePersistenceContext>
        <Notifications />
      </NotificationProvider>,
    );

    pick('amount');
    fireEvent.click(
      screen.getByRole('button', { name: 'Sort direction: Ascending' }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add another sort' }));
    pick('');

    const saved = persistence.tableState.mock.calls.map(
      ([[{ searchParamKey, searchParamValue }]]) => [
        searchParamKey,
        searchParamValue,
      ],
    );

    expect(saved).toStrictEqual([
      ['sorting', '{"amount":"asc"}'],
      ['sorting', '{"amount":"desc"}'],
      ['sorting', '{"amount":"desc","id":"asc"}'],
      ['sorting', '{"id":"asc"}'],
    ]);
    expect(
      screen.queryByText(DEFAULT_TRANSLATIONS.table.stateSaved),
    ).toBeNull();
    expect(sortSelect().value).toBe('id');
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

  it.each([
    { density: 'dense', padding: spacing.xxs },
    { density: 'compact', padding: spacing.xs },
    { density: 'comfortable', padding: spacing.sm },
    { density: 'spacious', padding: spacing.md },
  ] as const)(
    'has the inline padding of the cards at the $density density',
    ({ density, padding }) => {
      render(orders({ density }));

      const { style } = screen.getByTestId('table-cards-sort');

      expect(
        [...style].map((name) => style.getPropertyValue(name).trim()),
      ).toStrictEqual([padding]);
    },
  );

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
