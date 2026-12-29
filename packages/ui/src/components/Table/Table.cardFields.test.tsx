// @vitest-environment jsdom
/**
 * The fields an app gives the cards of a table.
 * jsdom evaluates no container query, so the declarations of the narrow container are read from the compiled StyleX rules, and what a browser makes of them is asserted by `e2e/table-card-fields.spec.ts` in the showcase.
 */

import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { logger } from '#ui/utils/logger';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import type {
  TableCardField,
  TableCellRenderer,
  TableColumn,
  TableProps,
} from './Table.types';

import { Table } from './Table.component';
import { TABLE_GROUP_ROW_FIELD } from './Table.constants';
import { tableCards } from './TableBase/tableCards.stylex';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type Loan = {
  readonly book: string;
  readonly id: string;
  readonly notes: string;
  readonly shelf: string;
};

type LoansArgs = {
  readonly cardFields?: readonly TableCardField<Loan>[];
  readonly columns?: readonly TableColumn<Loan>[];
  readonly response?: readonly Loan[];
};

type PlaceArgs = { readonly condition?: string; readonly key: string };

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    [
      '/src/components/Table/**/*.stylex.ts',
      '!/src/components/Table/**/*.fixtures.stylex.ts',
    ],
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const LOANS: readonly Loan[] = [
  { book: 'Dune', id: '1', notes: 'Torn cover, page 3', shelf: 'B' },
  { book: 'Emma', id: '2', notes: '', shelf: 'A' },
];

const COLUMNS: readonly TableColumn<Loan>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { key: 'shelf', label: 'Shelf' },
  { key: 'book', label: 'Book' },
  { key: 'notes', label: 'Notes', render: ({ notes }) => notes.slice(0, 4) },
  {
    key: 'actions',
    label: 'Actions',
    rowActions: () => [{ id: 'return', label: 'Return', onSelect: vi.fn() }],
  },
];

const LINES: TableColumn<Loan> = {
  key: 'id',
  label: 'Lines',
  renderLines: () => [],
};

const FIELDS: readonly TableCardField<Loan>[] = [
  { columnKey: 'book', place: 'title' },
  {
    cell: { kind: 'place', params: { prefix: 'Row' } },
    id: 'place',
    label: 'Place',
  },
  {
    columnKey: 'notes',
    label: 'Remarks',
    place: 'full',
    render: ({ notes }) => notes,
  },
  { columnKey: 'shelf', label: 'Stands on' },
];

const RENDERERS: readonly TableCellRenderer[] = [
  {
    kind: 'place',
    params: {
      '~standard': {
        validate: (value: unknown) => ({ value }),
        vendor: 'test',
        version: 1,
      },
    },
    render: ({ params, row }) =>
      `${(params as { readonly prefix: string }).prefix} ${(row as Loan).shelf}`,
  },
];

const loans = ({
  cardFields,
  columns = COLUMNS,
  response = LOANS,
}: LoansArgs = {}) => (
  <Table
    cardFields={cardFields}
    cellRenderers={RENDERERS}
    columns={columns}
    compactLayout='cards'
    layout='static'
    response={response}
    title='Loans'
  />
);

const PAGE = Promise.withResolvers<{ readonly data: readonly Loan[] }>();

const PagedLoans = () => (
  <TableLayout<Loan, { readonly data: readonly Loan[] }>
    cardFields={FIELDS}
    cellRenderers={RENDERERS}
    columnsState={createEmptyColumnsState<Loan>({ columns: COLUMNS })}
    compactLayout='cards'
    dataPromise={PAGE.promise}
    dataSelector={({ data }) => data}
    layout='static'
    metaState={{ title: { plural: 'Loans', singular: 'Loan' } }}
  />
);

const cellOf = (key: string) => {
  const cell = document.querySelector<HTMLElement>(
    `tbody tr:first-child [data-column-key="${CSS.escape(key)}"]`,
  );

  if (cell === null) throw new Error(`No cell ${key}`);

  return cell;
};

const displayOf = ({ condition, key }: PlaceArgs) =>
  read({ condition, element: cellOf(key), property: 'display' });

const narrowDisplay = (key: string) =>
  displayOf({ condition: tableCards.narrow, key });

const firstRow = () => screen.getAllByRole('row')[1] ?? document.body;

beforeEach(() => {
  vi.spyOn(logger, 'warn').mockImplementation(vi.fn());
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('cardFields', () => {
  it('shows the fields in their order, with their labels', () => {
    render(loans({ cardFields: FIELDS }));

    const order = ['book', 'card:1:place', 'card:2:notes', 'shelf'].map((key) =>
      Number(
        read({
          condition: tableCards.narrow,
          element: cellOf(key),
          property: 'order',
        }),
      ),
    );

    expect(order).toStrictEqual([-1000, 4, 5, 6]);
    expect(
      within(firstRow())
        .getAllByTestId('table-card-label')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Stands on', 'Place', 'Remarks']);
  });

  it('draws own content through a renderer or a function, in the card only', () => {
    render(loans({ cardFields: FIELDS }));

    expect(cellOf('card:1:place').textContent).toBe('PlaceRow B');
    expect(cellOf('card:2:notes').textContent).toBe(
      'RemarksTorn cover, page 3',
    );
    expect(cellOf('notes').textContent).toBe('Torn');

    expect(displayOf({ key: 'card:1:place' })).toBe('none');
    expect(displayOf({ key: 'card:2:notes' })).toBe('none');
    expect(displayOf({ key: 'notes' })).toBe('table-cell');
    expect(narrowDisplay('card:1:place')).toBe('flex');
    expect(narrowDisplay('card:2:notes')).toBe('block');
    expect(narrowDisplay('notes')).toBe('none');
  });

  it('leaves an own field with nothing to show out of its card', () => {
    render(
      loans({
        cardFields: [
          { columnKey: 'book' },
          { id: 'none', label: 'None', render: () => undefined },
        ],
      }),
    );

    expect(displayOf({ key: 'card:1:none' })).toBe('none');
    expect(narrowDisplay('card:1:none')).toBeUndefined();
  });

  it('keeps the row actions and names them after the head of the card', () => {
    render(loans({ cardFields: FIELDS }));

    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toStrictEqual(['Return: Dune', 'Return: Emma']);
    expect(narrowDisplay('actions')).not.toBe('none');
  });

  it('does not read them on a table with lines, and says so', () => {
    const columns = [...COLUMNS, LINES];

    render(loans({ columns }));
    const plain = document.body.cloneNode(true);
    cleanup();
    render(loans({ cardFields: FIELDS, columns }));

    expect(document.body.isEqualNode(plain)).toBe(true);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('cardFields is not read'),
    );
  });

  it('leaves a group row as it is', () => {
    const response = [
      {
        ...LOANS[0],
        [TABLE_GROUP_ROW_FIELD]: {
          aggregates: [],
          count: 2,
          isSubtotal: false,
          path: [{ columnKey: 'book', label: 'Dune', value: 'Dune' }],
        },
      } as unknown as Loan,
    ];

    render(loans({ response }));
    const plain = document.querySelector('tbody')?.cloneNode(true) ?? null;
    cleanup();
    render(loans({ cardFields: FIELDS, response }));

    expect(plain).not.toBeNull();
    expect(document.querySelector('tbody')?.isEqualNode(plain)).toBe(true);
  });

  it('warns once about a column the cards leave out', () => {
    render(loans({ cardFields: FIELDS.slice(0, 3) }));

    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('column "shelf" is not in cardFields'),
    );
  });

  it('warns about nothing when no cards are shown or no fields are given', () => {
    render(loans());
    render(
      <Table
        columns={COLUMNS}
        layout='static'
        response={LOANS}
        title='Plain'
      />,
    );

    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('says nothing in a production build', () => {
    vi.stubEnv('DEV', false);
    render(loans({ cardFields: FIELDS.slice(0, 3) }));

    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('reaches a paged list, and its rows on their way', async () => {
    const Stub = createRoutesStub([
      {
        Component: PagedLoans,
        path: '/',
      },
    ]);

    await act(async () => {
      render(<Stub />);
      await Promise.resolve();
    });

    expect(cellOf('card:1:place').textContent).toBe('Place');
    expect(narrowDisplay('card:1:place')).toBe('flex');

    await act(async () => {
      PAGE.resolve({ data: LOANS });
      await PAGE.promise;
    });

    expect(cellOf('card:1:place').textContent).toBe('PlaceRow B');
  });

  it('takes a field with a column or with content of its own', () => {
    type Fields = NonNullable<
      TableProps<Loan, readonly Loan[]>['cardFields']
    >[number];

    expectTypeOf<{ readonly columnKey: 'book' }>().toExtend<Fields>();
    expectTypeOf<{
      readonly id: 'x';
      readonly label: 'X';
      readonly render: () => string;
    }>().toExtend<Fields>();
    expectTypeOf<{
      readonly id: 'x';
      readonly label: 'X';
    }>().not.toExtend<Fields>();
    expectTypeOf<{ readonly columnKey: 'nope' }>().not.toExtend<Fields>();
  });
});
