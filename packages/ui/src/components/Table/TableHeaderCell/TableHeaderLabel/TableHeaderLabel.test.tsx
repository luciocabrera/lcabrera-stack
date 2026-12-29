// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type {
  TableColumn,
  TableFeatures,
  TableSortMode,
} from '#ui/components/Table/Table.types';

import { NotificationCenter } from '#ui/components/NotificationCenter';
import { Table } from '#ui/components/Table';
import { TableConfigProvider } from '#ui/components/Table/contexts/TableConfig';
import { TableOwnStackContext } from '#ui/components/Table/contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from '#ui/components/Table/contexts/TableFocus';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { tableHeaderLabelStyles } from './TableHeaderLabel.stylex';
import { TableHeaderSortSign } from './TableHeaderSortSign/TableHeaderSortSign.component';

type Row = {
  readonly city: string;
  readonly id: number;
  readonly name: string;
  readonly note: string;
};

const COLUMNS: readonly TableColumn<Row>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { key: 'name', label: 'Name' },
  { key: 'city', label: 'City' },
  { isSortable: false, key: 'note', label: 'Note' },
];

const ROWS: readonly Row[] = [
  { city: 'Oslo', id: 1, name: 'Bo', note: 'x' },
  { city: 'Lima', id: 2, name: 'Cy', note: 'y' },
  { city: 'Oslo', id: 3, name: 'Al', note: 'z' },
];

type RenderArgs = {
  readonly columns?: readonly TableColumn<Row>[];
  readonly features?: TableFeatures;
  readonly initialSorting?: readonly {
    readonly columnKey: keyof Row;
    readonly direction: 'asc' | 'desc';
  }[];
  readonly sortMode?: TableSortMode;
};

const renderTable = ({
  columns = COLUMNS,
  features = { columnMenu: true },
  initialSorting,
  sortMode,
}: RenderArgs = {}) =>
  render(
    <Table
      columns={columns}
      features={features}
      initialSorting={initialSorting}
      layout='static'
      response={ROWS}
      sortMode={sortMode}
    />,
  );

const labelButton = (name: string) => screen.getByRole('button', { name });

const press = (name: string) => {
  fireEvent.click(labelButton(name));
};

const chooseFromMenu = (args: {
  readonly entry: string;
  readonly label: string;
}) => {
  fireEvent.click(labelButton(`${args.label} column actions`));
  fireEvent.click(
    screen.getByRole('button', { hidden: true, name: args.entry }),
  );
};

const headers = () => screen.getAllByRole('columnheader');

const signs = () =>
  headers().map((header) => {
    const paths = header.querySelectorAll(
      ':scope [data-testid="table-header-sort-sign"] path',
    );

    return paths.length === 0
      ? undefined
      : [...paths].map((path) => path.getAttribute('d')).join(' ');
  });

const places = () =>
  headers().map(
    (header) =>
      header.querySelector(':scope [data-testid="table-header-sort-place"]')
        ?.textContent,
  );

const emptySpans = () =>
  headers().flatMap((header) => [
    ...header.querySelectorAll(':scope span:empty'),
  ]);

const descriptionOf = (name: string) => {
  const id = labelButton(name).getAttribute('aria-describedby');

  return id === null
    ? undefined
    : ([...document.querySelectorAll('[id]')].find(
        (element) => element.id === id,
      )?.textContent ?? 'missing');
};

const sortState = () => ({
  order: screen
    .getAllByTestId('table-body-cell')
    .filter((cell) => cell.dataset.columnKey === 'id')
    .map((cell) => cell.textContent),
  sorts: headers().map((header) => header.getAttribute('aria-sort')),
});

const sortStateAfterPress = (name: string) => {
  press(name);

  return sortState();
};

beforeAll(() => {
  for (const method of ['hidePopover', 'showPopover']) {
    Object.defineProperty(HTMLElement.prototype, method, {
      configurable: true,
      value: vi.fn(),
    });
  }
});

afterAll(() => {
  for (const method of ['hidePopover', 'showPopover']) {
    Reflect.deleteProperty(HTMLElement.prototype, method);
  }
});

afterEach(cleanup);

describe('TableHeaderLabel', () => {
  it('draws a sign of a different shape for each direction and for no sort, and none on a column that cannot be sorted', () => {
    renderTable({
      initialSorting: [
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'name', direction: 'desc' },
      ],
    });

    const [ascending, descending, neutral, unsortable] = signs();

    expect(unsortable).toBeUndefined();
    expect(
      [ascending, descending, neutral].every((sign) => sign !== undefined),
    ).toBe(true);
    expect(new Set([ascending, descending, neutral]).size).toBe(3);
  });

  it('hides the sign from assistive technology and names the button by the label alone', () => {
    renderTable();

    const button = labelButton('Name');

    expect(button.getAttribute('type')).toBe('button');
    expect(
      screen
        .getAllByTestId('table-header-sort-sign')
        .every((sign) => sign.getAttribute('aria-hidden') === 'true'),
    ).toBe(true);
    expect(
      button.querySelector(':scope [data-testid="table-header-label"]')
        ?.textContent,
    ).toBe('Name');
  });

  it('sorts ascending on the first press and turns the direction on each next one', () => {
    renderTable();

    expect([
      sortStateAfterPress('Name'),
      sortStateAfterPress('Name'),
      sortStateAfterPress('Name'),
    ]).toStrictEqual([
      { order: ['3', '1', '2'], sorts: ['none', 'ascending', 'none', null] },
      { order: ['2', '1', '3'], sorts: ['none', 'descending', 'none', null] },
      { order: ['3', '1', '2'], sorts: ['none', 'ascending', 'none', null] },
    ]);
  });

  it("replaces the sort when another column is pressed with sortMode='single'", () => {
    renderTable({ sortMode: 'single' });

    press('Name');
    press('City');

    expect(sortState().sorts).toStrictEqual([
      'none',
      'none',
      'ascending',
      null,
    ]);
  });

  it("gives the sort the column menu gives with sortMode='multiple'", () => {
    renderTable({ sortMode: 'multiple' });
    press('City');
    press('Name');
    press('City');

    const pressed = sortState();

    cleanup();
    renderTable({ sortMode: 'multiple' });
    chooseFromMenu({ entry: 'Ascending', label: 'City' });
    chooseFromMenu({ entry: 'Ascending', label: 'Name' });
    chooseFromMenu({ entry: 'Descending', label: 'City' });

    expect(pressed).toStrictEqual(sortState());
    expect(pressed).toStrictEqual({
      order: ['3', '1', '2'],
      sorts: ['none', 'ascending', 'descending', null],
    });
  });

  it('keeps the place of a column in the sort when a press turns its direction', () => {
    renderTable();
    press('City');
    press('Name');

    expect(places()).toStrictEqual([undefined, '2', '1', undefined]);

    press('City');

    expect(places()).toStrictEqual([undefined, '2', '1', undefined]);
    expect(sortState().sorts).toStrictEqual([
      'none',
      'ascending',
      'descending',
      null,
    ]);
  });

  it('numbers the sorted columns from two on, and describes the place without changing the name', () => {
    renderTable();
    press('City');

    expect(places()).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(descriptionOf('City')).toBeUndefined();
    expect(emptySpans()).toHaveLength(0);

    press('Name');

    expect(places()).toStrictEqual([undefined, '2', '1', undefined]);
    expect(descriptionOf('City')).toBe('Sort order: 1 of 2');
    expect(descriptionOf('Name')).toBe('Sort order: 2 of 2');
    expect(descriptionOf('Id')).toBeUndefined();

    chooseFromMenu({ entry: 'Clear Sorting', label: 'City' });

    expect(places()).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('gives the direction of a numbered column the shape of its sign', () => {
    renderTable();
    press('Name');

    const ascending = signs()[1];

    press('City');
    press('City');

    expect(signs()[1]).toBe(ascending);
    expect(signs()[2]).not.toBe(ascending);
    expect(
      headers()
        .slice(1, 3)
        .map((header) =>
          header
            .querySelector(':scope [data-testid="table-header-sort-sign"] svg')
            ?.getAttribute('viewBox'),
        ),
    ).toStrictEqual(['2 3 8 5', '2 4 8 5']);
  });

  it('stacks a place of two digits under its triangle', () => {
    const { rerender } = render(
      <TableHeaderSortSign place={9} sortDirection='asc' />,
    );
    const isStacked = () =>
      hasStylexStyle({
        element: screen.getByTestId('table-header-sort-sign'),
        style: tableHeaderLabelStyles.stackedSign,
      });

    expect(isStacked()).toBe(false);

    rerender(<TableHeaderSortSign place={1} sortDirection='asc' />);

    expect(isStacked()).toBe(false);

    rerender(<TableHeaderSortSign place={10} sortDirection='asc' />);

    expect(isStacked()).toBe(true);
    expect(screen.getByTestId('table-header-sort-place').textContent).toBe(
      '10',
    );
  });

  it('says the place in the header when the column menu is off', () => {
    const initialSorting = [
      { columnKey: 'city', direction: 'asc' },
      { columnKey: 'name', direction: 'desc' },
    ] as const;

    renderTable({ features: {}, initialSorting });

    expect(places()).toStrictEqual([undefined, '2', '1', undefined]);
    expect(screen.getByText('Sort order: 2 of 2')).toBeDefined();
    expect(screen.queryAllByRole('button')).toHaveLength(0);

    cleanup();
    renderTable({ features: {}, initialSorting: [initialSorting[0]] });

    expect(screen.queryByText(/Sort order/u)).toBeNull();
    expect(emptySpans()).toHaveLength(0);
  });

  it('draws no sign, number or description with sortSign off, and still sorts from the label', () => {
    renderTable({ features: { columnMenu: true, sortSign: false } });
    press('City');
    press('Name');

    expect(signs()).toStrictEqual([undefined, undefined, undefined, undefined]);
    expect(screen.queryByTestId('table-header-sort-place')).toBeNull();
    expect(descriptionOf('Name')).toBeUndefined();
    expect(sortState().sorts).toStrictEqual([
      'none',
      'ascending',
      'ascending',
      null,
    ]);
    expect(screen.queryByRole('button', { name: 'Note' })).toBeNull();
  });

  it('shows no message for a press and still shows one for the menu', () => {
    const persist = vi.fn();

    render(
      <NotificationProvider>
        <NotificationCenter />
        <TablePersistenceContext
          value={{
            columnSizing: vi.fn(),
            tableSearch: vi.fn(),
            tableSearchChange: vi.fn(),
            tableState: persist,
            uiFlags: vi.fn(),
          }}
        >
          <TableConfigProvider<Row>
            columnsState={createEmptyColumnsState({ columns: [...COLUMNS] })}
            metaState={{ persistenceKey: 'people' }}
          >
            <TableFocusProvider>
              <TableOwnStackContext value>
                <Table
                  columns={COLUMNS}
                  features={{ columnMenu: true }}
                  layout='static'
                  response={ROWS}
                />
              </TableOwnStackContext>
            </TableFocusProvider>
          </TableConfigProvider>
        </TablePersistenceContext>
      </NotificationProvider>,
    );
    press('Name');
    press('Name');

    expect(persist).toHaveBeenCalledTimes(2);
    expect(
      screen.queryByText(DEFAULT_TRANSLATIONS.table.stateSavedTitle),
    ).toBeNull();

    chooseFromMenu({ entry: 'Ascending', label: 'Name' });

    expect(persist).toHaveBeenCalledTimes(3);
    expect(
      screen.getByText(DEFAULT_TRANSLATIONS.table.stateSavedTitle),
    ).toBeDefined();
  });

  it('gives a column that cannot be sorted no button', () => {
    renderTable();

    expect(screen.queryByRole('button', { name: 'Note' })).toBeNull();
    expect(screen.getByText('Note')).toBeDefined();
  });

  it('keeps the direction of a sorted column and offers no sorting while the column menu is off', () => {
    renderTable({
      features: { columnMenu: false },
      initialSorting: [{ columnKey: 'name', direction: 'desc' }],
    });

    const drawn = signs();

    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(drawn.map((sign) => sign !== undefined)).toStrictEqual([
      false,
      true,
      false,
      false,
    ]);

    cleanup();
    renderTable({ initialSorting: [{ columnKey: 'name', direction: 'desc' }] });

    expect(signs()[1]).toBe(drawn[1]);
  });

  it('draws no sign on a header that is hidden', () => {
    renderTable({
      columns: [{ isHeaderHidden: true, key: 'name', label: 'Name' }],
    });

    expect(signs()).toStrictEqual([undefined]);
    expect(screen.queryByRole('button', { name: 'Name' })).toBeNull();
  });

  it('does not sort when the column is resized from its handle', () => {
    renderTable({ features: { columnMenu: true, resize: true } });

    const handle = screen.getByRole('separator', {
      name: 'Resize Name column',
    });

    fireEvent.mouseDown(handle, { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 140 });
    fireEvent.mouseUp(document, { clientX: 140 });
    fireEvent.click(handle);

    expect(sortState().sorts).toStrictEqual(['none', 'none', 'none', null]);
  });

  it('does not submit the form the table is in', () => {
    const handleSubmit = vi.fn((event: SubmitEvent) => {
      event.preventDefault();
    });
    const form = document.createElement('form');

    form.addEventListener('submit', handleSubmit);
    document.body.append(form);
    render(
      <Table
        columns={COLUMNS}
        features={{ columnMenu: true }}
        layout='static'
        response={ROWS}
      />,
      { container: form },
    );
    press('Name');

    expect(sortState().sorts).toContain('ascending');
    expect(handleSubmit).not.toHaveBeenCalled();
    form.remove();
  });
});
